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
let costumesReady = false;
let bookingsReady = false;

function setSyncBadge(text, mode = 'syncing') {
    const statusBadge = document.getElementById('syncStatusBadge');
    if (!statusBadge) return;
    const dotColor = mode === 'cloud'
        ? 'bg-emerald-500'
        : mode === 'syncing'
            ? 'bg-sky-500'
            : 'bg-amber-500';
    statusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full ${dotColor} ${mode === 'cloud' ? 'animate-pulse' : ''}"></span>${text}`;
}

function updateCloudBadgeIfReady() {
    if (costumesReady && bookingsReady) {
        setSyncBadge('クラウド同期中', 'cloud');
    }
}

function fallbackToLocal(onDataChange, label = 'ローカル動作中') {
    state.useFirebase = false;
    state.costumes = getSampleCostumes();
    state.bookings = getSampleBookings(state.costumes.map((c) => c.id), addDaysISO)
        .map((b, i) => ({ id: 'local-' + i, ...b }));
    setSyncBadge(label, 'local');
    onDataChange();
}

async function seedMissingDefaultCostumes(existingDocs) {
    const samples = getSampleCostumes();
    const existingCodes = new Set(
        existingDocs.map((d) => String(d.data()?.code || '').trim()).filter(Boolean)
    );
    const existingKeys = new Set(
        existingDocs.map((d) => `${d.data()?.category || ''}::${d.data()?.name || ''}`)
    );

    const missing = samples.filter((item) => {
        const byCode = item.code && existingCodes.has(item.code);
        const byName = existingKeys.has(`${item.category}::${item.name}`);
        return !byCode && !byName;
    });

    for (const item of missing) {
        const { id, ...data } = item;
        await addDoc(costumesCol, data);
    }
    return missing.length;
}

export async function initFirebase(onDataChange) {
    costumesReady = false;
    bookingsReady = false;
    setSyncBadge('接続確認中...', 'syncing');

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
        } else {
            await seedMissingDefaultCostumes(cSnap.docs);
        }

        onSnapshot(
            costumesCol,
            (snap) => {
                state.costumes = snap.docs
                    .map((d) => ({ id: d.id, ...d.data() }))
                    .sort((a, b) => (a.code || a.name).localeCompare(b.code || b.name, 'ja'));
                costumesReady = true;
                updateCloudBadgeIfReady();
                onDataChange();
            },
            (err) => {
                console.error('costumes onSnapshot error:', err);
                setSyncBadge('同期エラー（権限確認）', 'local');
            }
        );

        onSnapshot(
            bookingsCol,
            (snap) => {
                state.bookings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
                bookingsReady = true;
                updateCloudBadgeIfReady();
                onDataChange();
            },
            (err) => {
                console.error('bookings onSnapshot error:', err);
                setSyncBadge('同期エラー（権限確認）', 'local');
            }
        );
    } catch (e) {
        console.error('initFirebase error:', e);
        const code = e?.code ? ` (${e.code})` : '';
        fallbackToLocal(onDataChange, `ローカル動作中${code}`);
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
