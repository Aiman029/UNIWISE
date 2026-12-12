// Shared Malaysian IPTA & Public TVET Institution Metadata, Logo Resolver & Title Formatter

export const INSTITUTION_CATALOG = [
    { code: 'UTHM', name: 'Universiti Tun Hussein Onn Malaysia', type: 'IPTA / Universiti Awam', logo: '/images/institutions/uthm.png' },
    { code: 'UUM', name: 'Universiti Utara Malaysia', type: 'IPTA / Universiti Awam', logo: '/images/institutions/uum.png' },
    { code: 'UTEM', name: 'Universiti Teknikal Malaysia Melaka', type: 'IPTA / Universiti Awam', logo: '/images/institutions/utem.png' },
    { code: 'USIM', name: 'Universiti Sains Islam Malaysia', type: 'IPTA / Universiti Awam', logo: '/images/institutions/usim.png' },
    { code: 'UPSI', name: 'Universiti Pendidikan Sultan Idris', type: 'IPTA / Universiti Awam', logo: '/images/institutions/upsi.png' },
    { code: 'UPNM', name: 'Universiti Pertahanan Nasional Malaysia', type: 'IPTA / Universiti Awam', logo: '/images/institutions/upnm.png' },
    { code: 'UPM', name: 'Universiti Putra Malaysia', type: 'IPTA / Universiti Awam', logo: '/images/institutions/upm.png' },
    { code: 'POLITEKNIK', name: 'Politeknik', type: 'Institusi TVET Awam', logo: '/images/institutions/politeknik.png' },
    { code: 'UNISZA', name: 'Universiti Sultan Zainal Abidin', type: 'IPTA / Universiti Awam', logo: '/images/institutions/unisza.png' },
    { code: 'UNIMAS', name: 'Universiti Malaysia Sarawak', type: 'IPTA / Universiti Awam', logo: '/images/institutions/unimas.png' },
    { code: 'UNIMAP', name: 'Universiti Malaysia Perlis', type: 'IPTA / Universiti Awam', logo: '/images/institutions/unimap.png' },
    { code: 'UMT', name: 'Universiti Malaysia Terengganu', type: 'IPTA / Universiti Awam', logo: '/images/institutions/umt.png' },
    { code: 'UMS', name: 'Universiti Malaysia Sabah', type: 'IPTA / Universiti Awam', logo: '/images/institutions/ums.png' },
    { code: 'UMK', name: 'Universiti Malaysia Kelantan', type: 'IPTA / Universiti Awam', logo: '/images/institutions/umk.png' },
    { code: 'UMPSA', name: 'Universiti Malaysia Pahang Al-Sultan Abdullah', type: 'IPTA / Universiti Awam', logo: '/images/institutions/umpsa.png' },
    { code: 'UM', name: 'Universiti Malaya', type: 'IPTA / Universiti Awam', logo: '/images/institutions/um.png' },
    { code: 'UKM', name: 'Universiti Kebangsaan Malaysia', type: 'IPTA / Universiti Awam', logo: '/images/institutions/ukm.png' },
    { code: 'UITM', name: 'Universiti Teknologi Mara', type: 'IPTA / Universiti Awam', logo: '/images/institutions/uitm.png' },
    { code: 'UIAM', name: 'Universiti Islam Antarabangsa Malaysia', type: 'IPTA / Universiti Awam', logo: '/images/institutions/uiam.png' },
    { code: 'MARA, BPT', name: 'Mara, Bahagian Pendidikan Tinggi', type: 'Institusi Awam / MARA', logo: '/images/institutions/mara.png' },
    { code: 'KOLEJ KOMUNITI', name: 'Kolej Komuniti', type: 'Institusi TVET Awam', logo: '/images/institutions/kolejkomuniti.png' },
];

const BY_NAME = new Map(INSTITUTION_CATALOG.map((u) => [u.name.toLowerCase(), u]));
const BY_CODE = new Map(INSTITUTION_CATALOG.map((u) => [u.code.toLowerCase(), u]));

export function resolveInstitutionMeta(institutionNameOrCode = '', customMap = null) {
    if (!institutionNameOrCode) return null;
    const key = institutionNameOrCode.trim().toLowerCase();

    if (customMap && customMap.has(key)) {
        return customMap.get(key);
    }
    if (BY_NAME.has(key)) return BY_NAME.get(key);
    if (BY_CODE.has(key)) return BY_CODE.get(key);

    // Fuzzy fallback for campus-suffixed names e.g. "Politeknik Ungku Omar" or "UiTM Shah Alam"
    if (key.includes('politeknik')) return BY_CODE.get('politeknik');
    if (key.includes('kolej komuniti')) return BY_CODE.get('kolej komuniti');
    if (key.includes('uitm') || key.includes('teknologi mara')) return BY_CODE.get('uitm');
    if (key.includes('mara')) return BY_CODE.get('mara, bpt');

    return null;
}

export function getEstimatedDuration(level = '') {
    if (level === 'Foundation') return '1 Tahun (2 Semester)';
    if (level === 'Diploma') return '2.5 – 3 Tahun (5–6 Semester)';
    if (level === 'Certificate') return '1.5 – 2 Tahun (3–4 Semester)';
    return '2 – 3 Tahun';
}

export function getNextPathwaySummary(level = '', isTVET = false) {
    if (level === 'Foundation') {
        return 'Terus ke Tahun 1 Ijazah Sarjana Muda melalui kemasukan dalaman universiti atau UPUOnline.';
    }
    if (level === 'Certificate') {
        return 'Masuk terus ke industri kemahiran teknikal atau sambung ke peringkat Diploma Politeknik / TVET.';
    }
    if (isTVET) {
        return 'Kerjaya industri teknikal berpendapatan kemahiran atau pindahan kredit ke Ijazah Sarjana Muda Teknologi/Kejuruteraan (MTUN).';
    }
    return 'Pindahan kredit terus ke Tahun 2 Ijazah Sarjana Muda IPTA atau terus memasuki pasaran kerjaya eksekutif muda.';
}

const UPPERCASE_TOKENS = new Set([
    'IT',
    'ICT',
    'TESL',
    'TAHFIZ',
    'GIS',
    'CAD',
    'CAM',
    'CNC',
    'TVET',
    'STEM',
    'UITM',
    'UKM',
    'UM',
    'UPM',
    'USM',
    'UTM',
    'UUM',
    'UNIMAS',
    'UMS',
    'UPSI',
    'USIM',
    'UTHM',
    'UTEM',
    'UMPSA',
    'UNIMAP',
    'UNISZA',
    'UMT',
    'UMK',
    'UPNM',
    'UIAM',
    'KPM',
    'MARA',
    'DNA',
    'HALAL',
    'IIUM',
]);

const LOWERCASE_CONNECTORS = new Set(['dan', 'dengan', 'di', 'untuk', 'dalam', 'ke', 'of', 'and', 'in']);

export function formatCourseTitle(rawName = '') {
    if (!rawName) return '';
    return rawName
        .trim()
        .split(/\s+/)
        .map((word, index) => {
            const match = word.match(/^([([/"']*)(.*?)([)\]/.,"']*)$/);
            if (!match) return word;
            const [, prefix, core, suffix] = match;
            if (!core) return word;

            const upperCore = core.toUpperCase();
            if (UPPERCASE_TOKENS.has(upperCore)) {
                return `${prefix}${upperCore}${suffix}`;
            }

            if (core.includes('-')) {
                const parts = core.split('-').map((part, pIdx) => {
                    const up = part.toUpperCase();
                    if (UPPERCASE_TOKENS.has(up)) return up;
                    if (up === 'AL' || up === 'AS') return pIdx === 0 && index === 0 ? 'Al' : 'al';
                    return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
                });
                return `${prefix}${parts.join('-')}${suffix}`;
            }

            const lowerCore = core.toLowerCase();
            if (index > 0 && !prefix && LOWERCASE_CONNECTORS.has(lowerCore)) {
                return `${prefix}${lowerCore}${suffix}`;
            }

            return `${prefix}${lowerCore.charAt(0).toUpperCase()}${lowerCore.slice(1)}${suffix}`;
        })
        .join(' ');
}

export function cleanRequirementText(text = '') {
    if (!text) {
        return 'Lulus SPM dengan sekurang-kurangnya 5 kepujian termasuk Bahasa Melayu, Sejarah, dan subjek berkaitan bidang pengajian.';
    }
    const cleaned = text.replace(/\s*Purata Merit UPU:\s*[\d.]+%\.?/gi, '').trim();
    return cleaned || text;
}
