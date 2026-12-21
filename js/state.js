const today = new Date();

export const state = {
    currentYear: today.getFullYear(),
    currentMonth: today.getMonth(),
    viewMode: 'calendar',
    costumes: [],
    bookings: [],
    search: '',
    categoryFilter: '',
    typeFilter: '',
    holdFilter: '',
    statusFilter: '',
    costumeModalSearch: '',
    costumeModalCatFilter: '',
    user: null,
    useFirebase: false
};

export function formatDateISO(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getTodayISO() {
    return formatDateISO(new Date());
}

export function addDaysISO(baseDate, days) {
    return formatDateISO(new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days));
}

export function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[m]));
}
