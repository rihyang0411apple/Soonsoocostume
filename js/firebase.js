import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, addDoc, updateDoc, deleteDoc, onSnapshot, collection, getDocs } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { state, addDaysISO } from './state.js';
import { getSampleCostumes, getSampleBookings } from './config.js';

const appId = typeof __app_id !== 'undefined' ? __app_id : 'costume-reservation-app';

const DEFAULT_FIREBASE_CONFIG = {
    apiKey: 'AIzaSyCy34AEjnJPJg4ORKeuimI6IeqneChTSl0',
    authDomain: 'soonsoo-1a335.firebaseapp.com',
    projectId: 'soonsoo-1a335',
    storageBucket: 'soonsoo-1a335.firebasestorage.app',
    messagingSenderId: '471788442262',
    appId: '1:471788442262:web:771a9b2a1aee1a400be8b7'
};

const firebaseConfig = typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : DEFAULT_FIREBASE_CONFIG;

let db = null;
let auth = null;
let costumesCol = null;
let bookingsCol = null;

function setSyncBadge(text, isSynced) {
    const statusBadge = document.getElementById('syncStatusBadge');
    if (!statusBadge) return;
    const dotColor = isSynced ? 'bg-[#5b826d]' : 'bg-amber-500';
    statusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full ${dotColor} ${isSynced ? 'animate-pulse' : ''}"></span>${text}`;
}

export async function initFirebase(onDataChange) {
    try {
        const app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);

        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
        } else {
            await signInAnonymously(auth);
        }

        state.user = auth.currentUser;
        state.useFirebase = true;
        costumesCol = collection(db, 'artifacts', appId, 'public', 'data', 'costumes');
        bookingsCol = collection(db, 'artifacts', appId, 'public', 'data', 'bookings');

        const cSnap = await getDocs(costumesCol);
        if (cSnap.empty) {
            const samples = getSampleCostumes();
            const ids = [];
            for (const item of samples) {
                const { id, ...data } = item;
                const ref = await addDoc(costumesCol, data);
                ids.push(ref.id);
            }
            for (const b of getSampleBookings(ids, addDaysISO)) {
                await addDoc(bookingsCol, b);
            }
        }

        setSyncBadge('同期中', true);

        onSnapshot(costumesCol, (snap) => {
            state.costumes = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => (a.code || a.name).localeCompare(b.code || b.name, 'ja'));
            onDataChange();
        });

        onSnapshot(bookingsCol, (snap) => {
            state.bookings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onDataChange();
        });
    } catch (e) {
        console.error(e);
        state.useFirebase = false;
        state.costumes = getSampleCostumes();
        state.bookings = getSampleBookings(state.costumes.map((c) => c.id), addDaysISO)
            .map((b, i) => ({ id: 'local-' + i, ...b }));
        setSyncBadge('ローカル動作中', false);
        onDataChange();
    }
}

export async function saveBookingRecord(id, payload, onLocalChange) {
    if (state.useFirebase && state.user) {
        if (id) {
            await updateDoc(doc(bookingsCol, id), payload);
        } else {
            await addDoc(bookingsCol, payload);
        }
    } else {
        if (id) {
            const target = state.bookings.find((b) => b.id === id);
            if (target) Object.assign(target, payload);
        } else {
            state.bookings.push({ id: 'local-' + Date.now(), ...payload });
        }
        onLocalChange();
    }
}

export async function deleteBookingRecord(id, onLocalChange) {
    if (state.useFirebase && state.user) {
        await deleteDoc(doc(bookingsCol, id));
    } else {
        state.bookings = state.bookings.filter((b) => b.id !== id);
        onLocalChange();
    }
}

export async function saveCostumeRecord(id, payload, onLocalChange) {
    if (state.useFirebase && state.user) {
        if (id) {
            await updateDoc(doc(costumesCol, id), payload);
        } else {
            await addDoc(costumesCol, payload);
        }
    } else {
        if (id) {
            const target = state.costumes.find((c) => c.id === id);
            if (target) Object.assign(target, payload);
        } else {
            state.costumes.push({ id: 'local-c-' + Date.now(), ...payload });
        }
        onLocalChange();
    }
}

export async function updateCostumeStatusRecord(id, status, onLocalChange) {
    if (state.useFirebase && state.user) {
        await updateDoc(doc(costumesCol, id), { status });
    } else {
        const target = state.costumes.find((c) => c.id === id);
        if (target) target.status = status;
        onLocalChange();
    }
}

export async function deleteCostumeRecord(id, onLocalChange) {
    if (state.useFirebase && state.user) {
        await deleteDoc(doc(costumesCol, id));
    } else {
        state.costumes = state.costumes.filter((x) => x.id !== id);
        onLocalChange();
    }
}
