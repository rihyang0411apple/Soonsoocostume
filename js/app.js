import { state, getTodayISO } from './state.js';
import { APP_PASSWORD, AUTH_SESSION_KEY } from './config.js';
import {
    initFirebase,
    saveBookingRecord,
    deleteBookingRecord,
    saveCostumeRecord,
    updateCostumeStatusRecord,
    deleteCostumeRecord
} from './firebase.js';
import {
    setUnlockedUI,
    openModal,
    closeModal,
    openConfirm,
    bindConfirmOkButton,
    showToast,
    setBookingTypeUI
} from './ui.js';
import {
    renderAll,
    scrollCalendarToToday,
    showCostumeImagePopover,
    closeCostumeImagePopover,
    setViewMode,
    renderFilterOptions,
    renderCalendar,
    renderStatusView,
    renderCostumeListInModal
} from './render.js';

let firebaseStarted = false;

window.openModal = openModal;
window.closeModal = closeModal;

window.previewCostumeImage = (costumeId, anchorEl) => {
    showCostumeImagePopover(costumeId, anchorEl);
};

window.selectCategoryTab = (cat) => {
    state.categoryFilter = cat;
    closeCostumeImagePopover();
    renderAll();
};

window.toggleStatusFilter = (key) => {
    state.statusFilter = state.statusFilter === key ? '' : key;
    document.getElementById('statusFilter').value = state.statusFilter;
    renderStatusView();
};

window.updateCostumeStatus = async (id, status) => {
    await updateCostumeStatusRecord(id, status, renderStatusView);
    showToast('ステータスを更新しました');
};

function findConflictingBookings({ costumeId, startDate, endDate, excludeBookingId = '' }) {
    if (!costumeId || !startDate || !endDate) return [];
    const s = startDate <= endDate ? startDate : endDate;
    const e = startDate <= endDate ? endDate : startDate;
    return state.bookings.filter((b) => {
        if (excludeBookingId && b.id === excludeBookingId) return false;
        if (b.costumeId !== costumeId) return false;
        return b.startDate <= e && b.endDate >= s;
    });
}

function updateConflictUI() {
    const costumeId = document.getElementById('bookingCostumeId').value;
    const startDate = document.getElementById('bookingStartDate').value;
    const endDate = document.getElementById('bookingEndDate').value;
    const excludeBookingId = document.getElementById('bookingId').value;
    const alertEl = document.getElementById('conflictAlert');
    const detailEl = document.getElementById('conflictAlertDetail');
    const saveBtn = document.getElementById('btnSaveBooking');

    if (startDate && endDate && startDate > endDate) {
        alertEl.classList.remove('hidden');
        detailEl.textContent = '開始日より前の終了日は指定できません。';
        saveBtn.disabled = true;
        return;
    }

    const conflicts = findConflictingBookings({ costumeId, startDate, endDate, excludeBookingId });
    if (conflicts.length > 0) {
        const summary = conflicts.map((b) => {
            const holdLabel = b.isTentative ? '仮押さえ' : '確定';
            return `【${b.type}/${holdLabel}】${b.customerName || '名称未設定'}（${b.startDate}〜${b.endDate}）`;
        }).join('、');
        alertEl.className = 'p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2.5';
        alertEl.classList.remove('hidden');
        detailEl.className = 'mt-0.5 text-amber-800';
        detailEl.textContent = `警告：すでに ${summary} が入っています。保存は可能で、カレンダーに「!」マークが表示されます。`;
        saveBtn.disabled = false;
    } else {
        alertEl.classList.add('hidden');
        detailEl.textContent = '';
        saveBtn.disabled = false;
    }
    if (window.lucide) lucide.createIcons();
}

window.openNewBookingAt = (costumeId, dateISO) => {
    closeCostumeImagePopover();
    const target = state.costumes.find((c) => c.id === costumeId) || state.costumes[0];
    document.getElementById('bookingId').value = '';
    document.getElementById('bookingModalTitle').innerHTML = '<i data-lucide="calendar-plus" class="w-4 h-4 text-indigo-600"></i> 新規予約の登録';
    document.getElementById('btnDeleteBooking').classList.add('hidden');
    renderFilterOptions(target?.id || '', target?.category || '');
    setBookingTypeUI('婚礼');
    document.getElementById('bookingTentative').checked = false;
    document.getElementById('bookingStartDate').value = dateISO;
    document.getElementById('bookingEndDate').value = dateISO;
    document.getElementById('bookingCustomerName').value = '';
    document.getElementById('bookingAccessoryDiff').value = '';
    document.getElementById('bookingMemo').value = '';
    updateConflictUI();
    openModal('bookingModal');
};

window.editBookingById = (id) => {
    closeCostumeImagePopover();
    const b = state.bookings.find((x) => x.id === id);
    if (!b) return;
    document.getElementById('bookingId').value = b.id;
    document.getElementById('bookingModalTitle').innerHTML = '<i data-lucide="calendar-cog" class="w-4 h-4 text-indigo-600"></i> 予約の編集';
    document.getElementById('btnDeleteBooking').classList.remove('hidden');
    renderFilterOptions(b.costumeId, '');
    setBookingTypeUI(b.type || '婚礼');
    document.getElementById('bookingTentative').checked = !!b.isTentative;
    document.getElementById('bookingStartDate').value = b.startDate;
    document.getElementById('bookingEndDate').value = b.endDate;
    document.getElementById('bookingCustomerName').value = b.customerName || '';
    document.getElementById('bookingStatus').value = b.status || 'kobe';
    document.getElementById('bookingAccessoryDiff').value = b.accessoryDiff || '';
    document.getElementById('bookingMemo').value = b.memo || '';
    updateConflictUI();
    openModal('bookingModal');
};

window.editCostume = (id) => {
    const c = state.costumes.find((x) => x.id === id);
    if (!c) return;
    document.getElementById('costumeId').value = c.id;
    document.getElementById('costumeName').value = c.name;
    document.getElementById('costumeCode').value = c.code || '';
    document.getElementById('costumeCategory').value = c.category || '婦古典';
    document.getElementById('costumeStatus').value = c.status || 'unconfirmed';
};

window.deleteCostume = (id) => {
    openConfirm('衣装の削除', '削除しますか？', async () => {
        await deleteCostumeRecord(id, renderAll);
        showToast('削除しました');
    });
};

function startAppOnce() {
    if (firebaseStarted) return;
    firebaseStarted = true;
    initFirebase(() => {
        renderAll();
    });
}

function isAlreadyUnlocked() {
    try {
        return window.sessionStorage.getItem(AUTH_SESSION_KEY) === '1';
    } catch {
        return false;
    }
}

function bindPasswordGate() {
    const form = document.getElementById('passwordForm');
    const input = document.getElementById('passwordInput');
    const errorEl = document.getElementById('passwordError');

    if (isAlreadyUnlocked()) {
        setUnlockedUI(true);
        startAppOnce();
        return;
    }

    setUnlockedUI(false);
    input?.focus();

    input?.addEventListener('input', () => {
        errorEl?.classList.add('hidden');
    });

    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const entered = (input?.value || '').trim();
        if (entered === APP_PASSWORD) {
            errorEl?.classList.add('hidden');
            try {
                window.sessionStorage.setItem(AUTH_SESSION_KEY, '1');
            } catch {
                // ignore storage errors
            }
            setUnlockedUI(true);
            startAppOnce();
        } else {
            errorEl?.classList.remove('hidden');
            input?.select();
        }
    });
}

function bindEvents() {
    bindPasswordGate();
    bindConfirmOkButton();

    document.addEventListener('click', (e) => {
        const popover = document.getElementById('costumeImagePopover');
        if (popover && !popover.contains(e.target)) {
            closeCostumeImagePopover();
        }
    });

    document.getElementById('calendarContainer')?.addEventListener('scroll', () => {
        closeCostumeImagePopover();
    }, { passive: true });

    document.getElementById('bookingForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('bookingId').value;
        const payload = {
            costumeId: document.getElementById('bookingCostumeId').value,
            type: document.getElementById('bookingType').value || '婚礼',
            isTentative: document.getElementById('bookingTentative').checked,
            startDate: document.getElementById('bookingStartDate').value,
            endDate: document.getElementById('bookingEndDate').value,
            customerName: document.getElementById('bookingCustomerName').value.trim(),
            status: document.getElementById('bookingStatus').value,
            accessoryDiff: document.getElementById('bookingAccessoryDiff').value.trim(),
            memo: document.getElementById('bookingMemo').value.trim()
        };

        if (payload.startDate > payload.endDate) {
            showToast('開始日より前の終了日は指定できません', 'error');
            return;
        }

        const conflicts = findConflictingBookings({
            costumeId: payload.costumeId,
            startDate: payload.startDate,
            endDate: payload.endDate,
            excludeBookingId: id
        });

        await saveBookingRecord(id, payload, renderAll);
        closeModal('bookingModal');
        if (conflicts.length > 0) {
            showToast('警告：同日の予約と重複しています（カレンダーに「!」表示）', 'error');
        } else {
            showToast('保存しました');
        }
    });

    document.getElementById('btnDeleteBooking').addEventListener('click', () => {
        const id = document.getElementById('bookingId').value;
        if (!id) return;
        openConfirm('予約の削除', 'この予約を削除しますか？', async () => {
            await deleteBookingRecord(id, renderAll);
            closeModal('bookingModal');
            showToast('削除しました');
        });
    });

    document.getElementById('costumeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('costumeId').value;
        const payload = {
            name: document.getElementById('costumeName').value.trim(),
            code: document.getElementById('costumeCode').value.trim(),
            category: document.getElementById('costumeCategory').value,
            status: document.getElementById('costumeStatus').value
        };
        await saveCostumeRecord(id, payload, renderAll);
        e.target.reset();
        document.getElementById('costumeId').value = '';
        showToast('衣装を保存しました');
    });

    document.getElementById('btnTypeWedding').addEventListener('click', () => setBookingTypeUI('婚礼'));
    document.getElementById('btnTypeFitting').addEventListener('click', () => setBookingTypeUI('試着'));
    document.getElementById('bookingCategoryId').addEventListener('change', (e) => {
        renderFilterOptions(null, e.target.value);
        updateConflictUI();
    });
    ['bookingCostumeId', 'bookingStartDate', 'bookingEndDate'].forEach((id) => {
        document.getElementById(id).addEventListener('change', updateConflictUI);
    });

    document.getElementById('btnNewBooking').addEventListener('click', () => {
        window.openNewBookingAt(state.costumes[0]?.id || '', getTodayISO());
    });
    document.getElementById('btnViewCalendar').addEventListener('click', () => setViewMode('calendar'));
    document.getElementById('btnViewStatus').addEventListener('click', () => setViewMode('status'));
    document.getElementById('btnOpenCostumeModal').addEventListener('click', () => openModal('costumeModal'));

    document.getElementById('btnPrevMonth').addEventListener('click', () => {
        state.currentMonth--;
        if (state.currentMonth < 0) {
            state.currentMonth = 11;
            state.currentYear--;
        }
        closeCostumeImagePopover();
        renderAll();
    });
    document.getElementById('btnNextMonth').addEventListener('click', () => {
        state.currentMonth++;
        if (state.currentMonth > 11) {
            state.currentMonth = 0;
            state.currentYear++;
        }
        closeCostumeImagePopover();
        renderAll();
    });
    document.getElementById('btnToday').addEventListener('click', () => {
        const n = new Date();
        state.currentYear = n.getFullYear();
        state.currentMonth = n.getMonth();
        closeCostumeImagePopover();
        setViewMode('calendar');
        renderAll();
        requestAnimationFrame(() => scrollCalendarToToday('smooth'));
    });

    document.getElementById('searchInput').addEventListener('input', (e) => {
        state.search = e.target.value;
        closeCostumeImagePopover();
        renderCalendar();
        renderStatusView();
    });
    document.getElementById('typeFilter').addEventListener('change', (e) => {
        state.typeFilter = e.target.value;
        renderCalendar();
    });
    document.getElementById('holdFilter').addEventListener('change', (e) => {
        state.holdFilter = e.target.value;
        renderCalendar();
    });
    document.getElementById('statusFilter').addEventListener('change', (e) => {
        state.statusFilter = e.target.value;
        renderStatusView();
    });
    document.getElementById('costumeModalSearch').addEventListener('input', (e) => {
        state.costumeModalSearch = e.target.value;
        renderCostumeListInModal();
    });
    document.getElementById('costumeModalCatFilter').addEventListener('change', (e) => {
        state.costumeModalCatFilter = e.target.value;
        renderCostumeListInModal();
    });
}

window.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();
    bindEvents();
});
