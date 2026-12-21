export const APP_PASSWORD = '0503';
export const AUTH_SESSION_KEY = 'costumesync_unlocked';

export const COSTUME_CATEGORIES = ['婦古典', '郎古典', '唐衣', 'Sチマ', '一般チマ'];

export const CATEGORY_COLOR_MAP = {
    '婦古典': {
        tabActive: 'bg-rose-700 text-white border-rose-700 shadow-sm',
        tabIdle: 'bg-rose-50/70 text-rose-800 border-rose-200',
        badge: 'bg-rose-50 text-rose-700 border border-rose-200',
        borderL: 'border-l-4 border-l-rose-400'
    },
    '郎古典': {
        tabActive: 'bg-slate-800 text-white border-slate-800 shadow-sm',
        tabIdle: 'bg-slate-50 text-slate-700 border-slate-200',
        badge: 'bg-slate-100 text-slate-700 border border-slate-300',
        borderL: 'border-l-4 border-l-slate-600'
    },
    '唐衣': {
        tabActive: 'bg-amber-700 text-white border-amber-700 shadow-sm',
        tabIdle: 'bg-amber-50/70 text-amber-900 border-amber-200',
        badge: 'bg-amber-50 text-amber-800 border border-amber-200',
        borderL: 'border-l-4 border-l-amber-500'
    },
    'Sチマ': {
        tabActive: 'bg-violet-700 text-white border-violet-700 shadow-sm',
        tabIdle: 'bg-violet-50/70 text-violet-900 border-violet-200',
        badge: 'bg-violet-50 text-violet-700 border border-violet-200',
        borderL: 'border-l-4 border-l-violet-400'
    },
    '一般チマ': {
        tabActive: 'bg-teal-700 text-white border-teal-700 shadow-sm',
        tabIdle: 'bg-teal-50/70 text-teal-900 border-teal-200',
        badge: 'bg-teal-50 text-teal-700 border border-teal-200',
        borderL: 'border-l-4 border-l-teal-500'
    }
};

export const TYPE_MAP = {
    '婚礼': { barBg: 'bg-rose-500', barText: 'text-white' },
    '試着': { barBg: 'bg-teal-50 border border-dashed border-teal-500', barText: 'text-teal-800' }
};

export const STATUS_MAP = {
    kobe: { label: '神戸' },
    nagoya: { label: '名古屋' },
    transit: { label: '移動中' },
    cleaning: { label: 'クリーニング中' },
    unconfirmed: { label: '未確認' }
};

export function getSampleCostumes() {
    const fukotenNames = [
        '夜桜（黒）', '藤（紫）', '白藤（白）', '은모란(ピンク）', '桃藤（ピンク×脱色）',
        '花鳥（緑）', '花染（グラデ）', '煌（赤）', '紅白花（赤）', '桜（薄ピンク）',
        '龍（紫セットン）', '翔（소목단紫）', '金鳳凰（매화견白）'
    ];

    const tanguiNames = [
        '금사봉황', '생초 백모란', '은사봉황', '궝모란', '나비큰모란',
        '탈색장미 은박', '리본모란 연핑크', '오렌지 봉황', '桃藤', '이노명주 핑크 은박',
        '보라파스텔모란', '와인장미', '3D입체', '모본단 보라 공작', '黒백모란',
        '모본단 赤', '연핑크 비즈장미', '연핑크 펄비즈 백화', '연하늘색 잔꽃장미', '진하늘색 잔꽃장미',
        '옥색 화원자수', '노랑 소장미자수', '꽃무늬면레이스 줄레이스 짧은당의', '로얄녹색 금박', '로얄연오렌지 금박',
        '소장미전체수', '민자금사봉황보', '연보라 신모란', '이노명주 보라은박', '모본단 곤색 은박',
        '모본단 백색 공작새', '전통봉황연핑크'
    ];
const rorokotenNames = Array.from({ length: 24 }, (_, i) => `郎古典 ${i + 1}`);
    
    const fukoten = fukotenNames.map((name, i) => ({
        id: `kb-${String(i + 1).padStart(3, '0')}`,
        name, code: `KB-${String(i + 1).padStart(3, '0')}`, category: '婦古典', status: 'unconfirmed'
    }));

    const rorokoten = rorokotenNames.map((name, i) => ({
        id: `kg-${String(i + 1).padStart(3, '0')}`,
        name, code: `KG-${String(i + 1).padStart(3, '0')}`, category: '郎古典', status: 'unconfirmed'
    }));

    const tangui = tanguiNames.map((name, i) => ({
        id: `tg-${String(i + 1).padStart(3, '0')}`,
        name, code: `TG-${String(i + 1).padStart(3, '0')}`, category: '唐衣', status: 'unconfirmed'
    }));

    return [...fukoten, ...rorokoten, ...tangui];
}

export function getSampleBookings(costumeIds, addDaysISO) {
    const now = new Date();
    if (!costumeIds.length) return [];
    return [{
        costumeId: costumeIds[0],
        type: '婚礼',
        isTentative: false,
        startDate: addDaysISO(now, 0),
        endDate: addDaysISO(now, 1),
        customerName: '佐藤様 挙式',
        status: 'kobe',
        accessoryDiff: 'ノリゲ追加',
        memo: ''
    }];
}
