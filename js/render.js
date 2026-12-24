import { state, formatDateISO, getTodayISO, escapeHtml } from './state.js';
import { COSTUME_CATEGORIES, CATEGORY_COLOR_MAP, TYPE_MAP, STATUS_MAP } from './config.js';

export function renderAll() {
    document.getElementById('currentMonthLabel').textContent = `${state.currentYear}年 ${state.currentMonth + 1}月`;
    renderCategoryTabs();
    renderFilterOptions();
    renderCalendar();
    renderStatusView();
    renderCostumeListInModal();
    if (window.lucide) lucide.createIcons();
}

export function scrollCalendarToToday(behavior = 'smooth') {
    const container = document.getElementById('calendarContainer');
    const todayTh = document.querySelector('#calendarThead th[data-today="true"]');
    if (!container || !todayTh) return;

    const stickyCol = document.querySelector('#calendarThead th.sticky.left-0');
    const stickyWidth = stickyCol ? stickyCol.getBoundingClientRect().width : 0;
    const containerRect = container.getBoundingClientRect();
    const thRect = todayTh.getBoundingClientRect();

    const targetLeft = container.scrollLeft + (thRect.left - containerRect.left) - stickyWidth - 12;
    container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior
    });
}

export function showCostumeImagePopover(costumeId, anchorEl) {
    closeCostumeImagePopover();
    const costume = state.costumes.find((c) => c.id === costumeId);
    if (!costume) return;

    const code = String(costume.code || costume.id || '').trim();
    const imgUrl = costume.imageDataUrl || `./images/${encodeURIComponent(code)}.jpg`;

    const popover = document.createElement('div');
    popover.id = 'costumeImagePopover';
    popover.className = 'fixed z-[75] w-52 bg-white rounded-2xl shadow-2xl border border-[#e7ddd3] overflow-hidden p-2 space-y-1.5';
    popover.innerHTML = `
        <div class="flex items-center justify-between gap-2 px-1">
            <div class="min-w-0">
                <div class="text-xs font-bold text-[#2f2a28] truncate">${escapeHtml(costume.name)}</div>
                <div class="text-[10px] font-mono text-[#85786f]">${escapeHtml(code || 'コード未設定')}</div>
            </div>
            <button type="button" id="btnCloseCostumePopover" class="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0" aria-label="閉じる">
                <span class="text-xs font-bold leading-none">×</span>
            </button>
        </div>
        <div class="w-full h-48 rounded-xl bg-[#faf7f4] border border-[#ece3da] flex items-center justify-center overflow-hidden relative">
            <img src="${imgUrl}" alt="${escapeHtml(costume.name)}" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');">
            <div class="hidden p-3 text-center space-y-1">
                <div class="text-xs font-semibold text-[#85786f]">画像未登録</div>
                <div class="text-[10px] text-[#a3968c] font-mono break-all">images/${escapeHtml(code)}.jpg</div>
            </div>
        </div>
    `;

    document.body.appendChild(popover);

    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
        const rect = anchorEl.getBoundingClientRect();
        const popW = 208;
        const popH = 248;
        let left = rect.right + 8;
        let top = rect.top - 8;

        if (left + popW > window.innerWidth - 12) {
            left = Math.max(12, rect.left);
            top = rect.bottom + 6;
        }
        if (top + popH > window.innerHeight - 12) {
            top = Math.max(12, window.innerHeight - popH - 12);
        }
        popover.style.left = `${left}px`;
        popover.style.top = `${top}px`;
    } else {
        popover.style.left = '50%';
        popover.style.top = '50%';
        popover.style.transform = 'translate(-50%, -50%)';
    }

    popover.querySelector('#btnCloseCostumePopover')?.addEventListener('click', (e) => {
        e.stopPropagation();
        closeCostumeImagePopover();
    });
}

export function closeCostumeImagePopover() {
    document.getElementById('costumeImagePopover')?.remove();
}

export function setViewMode(mode) {
    state.viewMode = mode;
    const isStatus = mode === 'status';
    document.getElementById('calendarViewSection')?.classList.toggle('hidden', isStatus);
    document.getElementById('statusViewSection')?.classList.toggle('hidden', !isStatus);

    const btnCal = document.getElementById('btnViewCalendar');
    const btnStatus = document.getElementById('btnViewStatus');

    btnCal.className = isStatus
        ? 'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#75685f] hover:text-[#2f2a28] transition'
        : 'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-[#2f2a28] shadow-sm transition';
    btnStatus.className = isStatus
        ? 'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-[#2f2a28] shadow-sm transition'
        : 'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#75685f] hover:text-[#2f2a28] transition';

    if (isStatus) {
        closeCostumeImagePopover();
        renderStatusView();
    }
    if (window.lucide) lucide.createIcons();
}

export function renderCategoryTabs() {
    const tabs = [{ id: '', label: 'すべて' }, ...COSTUME_CATEGORIES.map((c) => ({ id: c, label: c }))];
    document.getElementById('categoryTabsContainer').innerHTML = tabs.map((tab) => {
        const isActive = state.categoryFilter === tab.id;
        const count = tab.id === ''
            ? state.costumes.length
            : state.costumes.filter((c) => c.category === tab.id).length;
        const style = tab.id ? CATEGORY_COLOR_MAP[tab.id] : null;
        const cls = isActive
            ? (style ? style.tabActive : 'bg-[#2f2a28] text-white border-[#2f2a28]')
            : (style ? style.tabIdle : 'bg-[#faf7f4] text-[#6d6058] border-[#e7ddd3]');
        return `<button type="button" onclick="window.selectCategoryTab('${escapeHtml(tab.id)}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition whitespace-nowrap ${cls}">
            <span>${escapeHtml(tab.label)}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[11px] ${isActive ? 'bg-white/25 text-white' : 'bg-white text-slate-600'}">${count}</span>
        </button>`;
    }).join('');
}

export function renderFilterOptions(preferredCostumeId = null, preferredCategory = null) {
    const catSel = document.getElementById('bookingCategoryId');
    const cosSel = document.getElementById('bookingCostumeId');
    if (preferredCategory !== null) catSel.value = preferredCategory;
    const list = state.costumes.filter((c) => !catSel.value || c.category === catSel.value);
    cosSel.innerHTML = list.map((c) =>
        `<option value="${c.id}">${c.code ? `[${escapeHtml(c.code)}] ` : ''}${escapeHtml(c.name)}</option>`
    ).join('');
    if (preferredCostumeId && list.some((c) => c.id === preferredCostumeId)) {
        cosSel.value = preferredCostumeId;
    }
}

export function renderCalendar() {
    const thead = document.getElementById('calendarThead');
    const tbody = document.getElementById('calendarTbody');
    const year = state.currentYear;
    const month = state.currentMonth;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = getTodayISO();
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];

    const filteredCostumes = state.costumes.filter((c) => {
        if (state.categoryFilter && c.category !== state.categoryFilter) return false;
        if (state.search) {
            const q = state.search.toLowerCase();
            if (!(c.name || '').toLowerCase().includes(q) && !(c.code || '').toLowerCase().includes(q)) return false;
        }
        return true;
    });

    let th = `<tr><th class="sticky left-0 z-30 bg-slate-50 border-b border-r border-slate-200 px-3 py-2 w-[180px] sm:w-[230px] text-xs font-bold sticky-col-shadow">衣装（${filteredCostumes.length}件）</th>`;
    for (let d = 1; d <= daysInMonth; d++) {
        const iso = formatDateISO(new Date(year, month, d));
        const dow = new Date(year, month, d).getDay();
        const isToday = iso === todayISO;
        th += `<th ${isToday ? 'data-today="true"' : ''} class="border-b border-r border-slate-200 py-1.5 text-center w-[46px] ${
            isToday ? 'bg-indigo-50 text-indigo-700 font-bold' : 'bg-slate-50 text-slate-600'
        }"><div class="text-[10px]">${dayNames[dow]}</div><div class="text-xs">${d}</div></th>`;
    }
    thead.innerHTML = th + '</tr>';

    let tb = '';
    for (const c of filteredCostumes) {
        const style = CATEGORY_COLOR_MAP[c.category] || { borderL: 'border-l-4 border-l-slate-300' };
        tb += `<tr class="hover:bg-slate-50/60"><td class="sticky left-0 z-10 bg-white border-r border-slate-200 ${style.borderL} px-3 py-2 text-xs font-bold truncate sticky-col-shadow cursor-pointer hover:text-[#b88b6a] hover:bg-[#faf7f4] transition" title="クリックで画像プレビュー" onclick="event.stopPropagation(); window.previewCostumeImage('${c.id}', this)">${escapeHtml(c.name)}</td>`;
        for (let d = 1; d <= daysInMonth; d++) {
            const iso = formatDateISO(new Date(year, month, d));
            const dayBookings = state.bookings.filter((x) => {
                if (x.costumeId !== c.id || x.startDate > iso || x.endDate < iso) return false;
                if (state.typeFilter && x.type !== state.typeFilter) return false;
                if (state.holdFilter === 'confirmed' && x.isTentative) return false;
                if (state.holdFilter === 'tentative' && !x.isTentative) return false;
                return true;
            });
            const b = dayBookings[0];
            const hasOverlapMark = dayBookings.length > 1;
            if (b) {
                const tp = TYPE_MAP[b.type] || TYPE_MAP['婚礼'];
                const holdCls = b.isTentative
                    ? 'border border-dashed border-amber-500 bg-amber-100 text-amber-900'
                    : `${tp.barBg} ${tp.barText}`;
                const overlapBadge = hasOverlapMark
                    ? `<span title="同日に複数予約あり（重複警告）" class="shrink-0 w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] font-black inline-flex items-center justify-center shadow ring-1 ring-white">!</span>`
                    : '';
                tb += `<td class="border-r border-slate-100 p-0 h-11 cursor-pointer ${hasOverlapMark ? 'bg-amber-50/80' : ''}" onclick="window.editBookingById('${b.id}')"><div class="h-8 mx-0.5 rounded px-1.5 flex items-center justify-between gap-1 text-[10px] font-semibold truncate ${holdCls}"><span class="truncate">${b.startDate === iso ? (b.isTentative ? '仮 ' : '') + escapeHtml(b.customerName) : ''}</span>${overlapBadge}</div></td>`;
            } else {
                const storeTint = iso >= todayISO
                    ? (c.status === 'kobe'
                        ? 'bg-sky-200/80 hover:bg-sky-300/70'
                        : c.status === 'nagoya'
                            ? 'bg-rose-200/80 hover:bg-rose-300/70'
                            : 'hover:bg-slate-100/70')
                    : 'hover:bg-slate-100/70';
                tb += `<td class="border-r border-slate-100 p-0 h-11 cursor-pointer transition-colors ${storeTint}" onclick="window.openNewBookingAt('${c.id}', '${iso}')"></td>`;
            }
        }
        tb += '</tr>';
    }
    tbody.innerHTML = tb || `<tr><td colspan="${daysInMonth + 1}" class="py-10 text-center text-sm text-slate-400">衣装がありません</td></tr>`;
}

export function renderStatusView() {
    const summaryBar = document.getElementById('statusSummaryBar');
    const listContainer = document.getElementById('statusListContainer');
    if (!summaryBar || !listContainer) return;

    const statusKeys = ['kobe', 'nagoya', 'transit', 'cleaning', 'unconfirmed'];
    const baseList = state.costumes.filter((c) => {
        if (state.categoryFilter && c.category !== state.categoryFilter) return false;
        if (state.search) {
            const q = state.search.toLowerCase();
            if (!(c.name || '').toLowerCase().includes(q) && !(c.code || '').toLowerCase().includes(q)) return false;
        }
        return true;
    });

    summaryBar.innerHTML = statusKeys.map((key) => {
        const count = baseList.filter((c) => (c.status || 'unconfirmed') === key).length;
        const active = state.statusFilter === key;
        return `<button type="button" onclick="window.toggleStatusFilter('${key}')" class="p-2.5 rounded-xl border text-left transition ${
            active ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
        }">
            <div class="text-[11px] opacity-80">${escapeHtml(STATUS_MAP[key].label)}</div>
            <div class="text-base font-bold mt-0.5">${count}着</div>
        </button>`;
    }).join('');

    const filtered = baseList.filter((c) => !state.statusFilter || (c.status || 'unconfirmed') === state.statusFilter);
    listContainer.innerHTML = filtered.length
        ? filtered.map((c) => {
            const st = c.status || 'unconfirmed';
            const catStyle = CATEGORY_COLOR_MAP[c.category] || { badge: 'bg-slate-100 text-slate-700' };
            return `<div class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/80">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-sm font-bold text-slate-900 cursor-pointer hover:text-[#b88b6a] transition" title="クリックで画像プレビュー" onclick="event.stopPropagation(); window.previewCostumeImage('${c.id}', this)">${escapeHtml(c.name)}</span>
                    <span class="text-xs font-mono text-slate-400">${escapeHtml(c.code || '')}</span>
                    <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${catStyle.badge}">${escapeHtml(c.category || '')}</span>
                </div>
                <select onchange="window.updateCostumeStatus('${c.id}', this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700">
                    ${statusKeys.map((k) => `<option value="${k}" ${st === k ? 'selected' : ''}>${STATUS_MAP[k].label}</option>`).join('')}
                </select>
            </div>`;
        }).join('')
        : '<div class="py-10 text-center text-sm text-slate-400">該当する衣装がありません</div>';
}

export function renderCostumeListInModal() {
    const list = state.costumes.filter((c) => {
        if (state.costumeModalCatFilter && c.category !== state.costumeModalCatFilter) return false;
        if (state.costumeModalSearch && !c.name.toLowerCase().includes(state.costumeModalSearch.toLowerCase())) return false;
        return true;
    });
    document.getElementById('costumeModalCount').textContent = `(${list.length} / 全${state.costumes.length}件)`;
    document.getElementById('costumeListContainer').innerHTML = list.map((c) => `
        <div class="px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
            <div>
                <span class="font-bold">${escapeHtml(c.name)}</span>
                <span class="text-slate-400 font-mono ml-1">${escapeHtml(c.code || '')}</span>
                <span class="ml-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">${escapeHtml(c.category || '')}</span>
            </div>
            <div class="flex gap-1">
                <button type="button" onclick="window.editCostume('${c.id}')" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200">編集</button>
                <button type="button" onclick="window.deleteCostume('${c.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100">削除</button>
            </div>
        </div>
    `).join('');
}
