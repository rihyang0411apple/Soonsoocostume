import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, addDoc, updateDoc, deleteDoc, onSnapshot, collection, getDocs } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { state, addDaysISO } from './state.js';
import { getSampleCostumes, getSampleBookings } from './config.js';

const appId = typeof __app_id !== 'undefined' ? __app_id : 'costume-reservation-app';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;

let db = null;
let auth = null;
let costumesCol = null;
let bookingsCol = null;

export async function initFirebase(onDataChange) {
    const statusBadge = document.getElementById('syncStatusBadge');

    if (!firebaseConfig) {
        state.costumes = getSampleCostumes();
        state.bookings = getSampleBookings(state.costumes.map((c) => c.id), addDaysISO)
            .map((b, i) => ({ id: 'local-' + i, ...b }));
        if (statusBadge) statusBadge.textContent = 'ローカル動作中';
        onDataChange();
        return;
    }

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
        state.costumes = getSampleCostumes();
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
