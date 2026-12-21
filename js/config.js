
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

// 初期衣装リスト（追加・修正はここだけ触ればOK）
export function getSampleCostumes() {
    const fukotenNames = [
        '夜桜（黒）',
        '藤（紫）',
        '白藤（白）',
        '은모란(ピンク）',
        '桃藤（ピンク×脱色）',
        '花鳥（緑）',
        '花染（グラデ）',
        '煌（赤）',
        '紅白花（赤）',
        '桜（薄ピンク）',
        '白花蘭（水色）',
        '리본모란（ミント）',
        '梅桜（オレンジ）',
        '로얄모란（赤）',
        '상위원（スワロ）',
        '紅（アイボリー）',
        '錦糸（白×金織）',
        '楽園（緑）',
        '碧（青）',
        '凛（ベージュ銀箔）',
        '誉（黄）',
        '麗（白WD生地）',
        '薔薇（赤）',
        '春花（ピンク）',
        '舞（紺×ピンク）',
        '佳（赤）',
        '清（黄緑）',
        '雪花（白）',
        '華（濃ピンク）',
        '美咲（ピンク）',
        '香（紺×ピンク）',
        '雅（赤×紫）',
        '孔雀（渋색동）',
        '색동（パステル）',
        '秀（カーキ×ピンク）',
        '悠（カーキ）',
        '玉花（緑）',
        '后（赤金銀箔）',
        '苺（ピンク×黄）',
        '黄金（オレンジ）',
        '蝶（濃水色）',
        '花（ピンク）',
        '虹（대목단색동）',
        '彩（黄緑）',
        '深（深緑）',
        '伝統（赤×색동）'
    ];

    const rorokotenNames = [
        '尚（黒３D）',
        '慶（黒金箔）',
        '玄（黒銀箔）',
        '白花蘭（アイボリー）',
        '紫宝（紫）',
        '絢（えんじ）',
        '鳳（黒金箔）',
        '秀（カーキ）',
        '永（黒鳳凰牡丹）',
        '真（黒花蝶繍）',
        '潤（紺金龍）',
        '銀海（紺銀箔）',
        '豪（深緑화문사）',
        '涼（水色銀）',
        '寿（青銀龍）',
        '香（緑花）',
        '椿（赤菊）',
        '桜（水色）',
        '錦糸',
        '白麗（대목단白）',
        '水麗（소목단水色）',
        '龍（紫セットン）',
        '翔（소목단紫）',
        '金鳳凰（매화견白）'
    ];

    const fukoten = fukotenNames.map((name, i) => ({
        id: `kb-${String(i + 1).padStart(3, '0')}`,
        name,
        code: `KB-${String(i + 1).padStart(3, '0')}`,
        category: '婦古典',
        status: 'unconfirmed'
    }));

    const rorokoten = rorokotenNames.map((name, i) => ({
        id: `kg-${String(i + 1).padStart(3, '0')}`,
        name,
        code: `KG-${String(i + 1).padStart(3, '0')}`,
        category: '郎古典',
        status: 'unconfirmed'
    }));

    const tangui = [];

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
