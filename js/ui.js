let confirmCallback = null;

export function setUnlockedUI(unlocked) {
    const gate = document.getElementById('passwordGate');
    const shell = document.getElementById('appShell');
    if (gate) gate.classList.toggle('hidden', unlocked);
    if (shell) shell.classList.toggle('hidden', !unlocked);
    if (window.lucide) lucide.createIcons();
}

export function openModal(id) {
    document.getElementById(id)?.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
}

export function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
}

export function openConfirm(title, message, onOk) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    confirmCallback = onOk;
    openModal('confirmModal');
}

export function bindConfirmOkButton() {
    document.getElementById('confirmModalOkBtn').addEventListener('click', async () => {
        const cb = confirmCallback;
        confirmCallback = null;
        closeModal('confirmModal');
        if (typeof cb === 'function') await cb();
    });
}

export function showToast(message, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast-enter pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold ${
        type === 'error' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-white'
    }`;
    el.textContent = message;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 2600);
}

export function setBookingTypeUI(type) {
    document.getElementById('bookingType').value = type;
    const btnW = document.getElementById('btnTypeWedding');
    const btnF = document.getElementById('btnTypeFitting');
    if (type === '試着') {
        btnF.className = 'booking-type-btn flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition shadow-sm bg-teal-600 text-white';
        btnW.className = 'booking-type-btn flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition text-slate-600';
    } else {
        btnW.className = 'booking-type-btn flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition shadow-sm bg-rose-500 text-white';
        btnF.className = 'booking-type-btn flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition text-slate-600';
    }
}
