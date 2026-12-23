import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import LandingLayout from '@/Components/LandingLayout';
import '../../../css/directory-editorial.css';
import RiasecBadges from '@/Components/RiasecBadges';
import ModalPortal from '@/Components/ModalPortal';
import ProgrammeCompareModal from '@/Components/ProgrammeCompareModal';
import UpuShortlistDrawer from '@/Components/UpuShortlistDrawer';
import { calculateAdmissionChance } from '@/Utils/admissionChance';
import { RIASEC_META, RIASEC_ORDER, getProgrammeRiasecTypes } from '@/Utils/riasec';
import {
    formatCourseTitle,
    cleanRequirementText,
    resolveInstitutionMeta,
    getEstimatedDuration,
} from '@/Utils/institutions';
import { useUpuShortlist } from '@/Utils/upuShortlist';
import {
    School,
    BookOpen,
    Search,
    CheckCircle2,
    X,
    Cpu,
    Wrench,
    ChevronLeft,
    ChevronRight,
    ArrowUpDown,
    Compass,
    ArrowUpRight,
    LayoutGrid,
    Rows3,
    ChevronDown,
    ChevronUp,
    Mic,
    RotateCcw,
    Scale,
    Bookmark,
    BookmarkCheck,
    SlidersHorizontal,
    Clock,
} from 'lucide-react';

const LEVEL_META = {
    Diploma: {
        label: 'Diploma',
        pillClass: 'bg-sky-500/12 text-sky-800 border-sky-300/70',
    },
    Foundation: {
        label: 'Asasi',
        pillClass: 'bg-violet-500/12 text-violet-800 border-violet-300/70',
    },
    Certificate: {
        label: 'Sijil',
        pillClass: 'bg-emerald-500/12 text-emerald-800 border-emerald-300/70',
    },
};

const TRAIT_REFRACTION = {
    Realistic: {
        bar: 'from-emerald-400 via-teal-500 to-emerald-600',
        meter: 'from-emerald-500 to-teal-400',
        chipActive: 'bg-emerald-600 text-white border-emerald-600 shadow-emerald-600/25',
        chipIdle: 'bg-white/85 text-emerald-800 border-emerald-200 hover:border-emerald-400',
    },
    Investigative: {
        bar: 'from-sky-400 via-blue-500 to-indigo-600',
        meter: 'from-sky-500 to-blue-500',
        chipActive: 'bg-sky-600 text-white border-sky-600 shadow-sky-600/25',
        chipIdle: 'bg-white/85 text-sky-800 border-sky-200 hover:border-sky-400',
    },
    Artistic: {
        bar: 'from-fuchsia-400 via-purple-500 to-violet-600',
        meter: 'from-purple-500 to-fuchsia-500',
        chipActive: 'bg-purple-600 text-white border-purple-600 shadow-purple-600/25',
        chipIdle: 'bg-white/85 text-purple-800 border-purple-200 hover:border-purple-400',
    },
    Social: {
        bar: 'from-rose-400 via-pink-500 to-rose-600',
        meter: 'from-rose-500 to-pink-500',
        chipActive: 'bg-rose-600 text-white border-rose-600 shadow-rose-600/25',
        chipIdle: 'bg-white/85 text-rose-800 border-rose-200 hover:border-rose-400',
    },
    Enterprising: {
        bar: 'from-amber-400 via-orange-500 to-amber-600',
        meter: 'from-amber-500 to-orange-400',
        chipActive: 'bg-amber-600 text-white border-amber-600 shadow-amber-600/25',
        chipIdle: 'bg-white/85 text-amber-900 border-amber-200 hover:border-amber-400',
    },
    Conventional: {
        bar: 'from-indigo-400 via-indigo-500 to-slate-700',
        meter: 'from-indigo-500 to-violet-500',
        chipActive: 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-600/25',
        chipIdle: 'bg-white/85 text-indigo-800 border-indigo-200 hover:border-indigo-400',
    },
};

function handleCardPointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
}

export default function Index({
    programmes = [],
    pagination = { current_page: 1, last_page: 1, per_page: 12, total: 0 },
    filters = {},
    universities = [],
    facetCounts = { all: 0, Diploma: 0, Foundation: 0, Certificate: 0, stem: 0, tvet: 0, temuduga: 0, tinggi: 0 },
    meritRange = null,
    totalCatalogCount = 0,
    userMeritScore = null,
    userTopTraits = [],
}) {
    const { auth } = usePage().props;
    const userId = auth?.user?.id;
    const isGuest = !auth?.user;

    const searchInputRef = useRef(null);
    const debounceRef = useRef(null);

    const [selectedProgramme, setSelectedProgramme] = useState(null);
    const [expandAllInstitutions, setExpandAllInstitutions] = useState(false);

    // On-demand requirement cache (never sent in bulk list payloads to prevent scraping)
    const [requirementCache, setRequirementCache] = useState({});
    const [loadingReqIds, setLoadingReqIds] = useState({});

    // Server-synced filter state
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const [selectedInst, setSelectedInst] = useState(filters.inst || 'all');
    const [selectedLevel, setSelectedLevel] = useState(filters.level || 'all');
    const [selectedTag, setSelectedTag] = useState(filters.tag || 'all');
    const [selectedRiasec, setSelectedRiasec] = useState(filters.riasec || 'all');
    const [selectedChance, setSelectedChance] = useState(filters.chance || 'all');
    const [selectedSort, setSelectedSort] = useState(filters.sort || 'merit_desc');
    const [viewMode, setViewMode] = useState(filters.view === 'ledger' ? 'ledger' : 'grid');
    const [onlySavedFilter, setOnlySavedFilter] = useState(Boolean(filters.only_saved));

    // Interactive "What-If" Merit Simulator state
    const [simulatorOpen, setSimulatorOpen] = useState(filters.sim_merit !== null && filters.sim_merit !== undefined);
    const [simulatedMerit, setSimulatedMerit] = useState(
        filters.sim_merit !== null && filters.sim_merit !== undefined ? Number(filters.sim_merit) : null
    );
    const effectiveMeritScore = simulatedMerit !== null ? simulatedMerit : userMeritScore;
    const isSimulating = simulatedMerit !== null;

    // Persistent UPU 1–12 Shortlist & Side-by-Side Comparison (up to 3 cached across pages!)
    const {
        shortlist,
        maxChoices,
        isSaved,
        toggleItem,
        moveItem,
        removeItem,
        clearAll: clearShortlist,
        formatSlipText,
    } = useUpuShortlist(userId);
    const [shortlistDrawerOpen, setShortlistDrawerOpen] = useState(false);

    // Store compared programme objects so selections survive pagination across server pages
    const [comparedItems, setComparedItems] = useState([]);
    const [compareModalOpen, setCompareModalOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const showToast = (msg) => {
        setToastMessage(msg);
        window.clearTimeout(window.__uniwiseDirToast);
        window.__uniwiseDirToast = window.setTimeout(() => setToastMessage(''), 2400);
    };

    // Fetch single programme entry_requirement on demand via anti-scrape XHR endpoint
    const fetchProgrammeRequirement = useCallback(
        async (progId) => {
            if (!progId || requirementCache[progId] !== undefined || loadingReqIds[progId]) {
                return;
            }
            setLoadingReqIds((prev) => ({ ...prev, [progId]: true }));
            try {
                const res = await fetch(`/directory/programme/${progId}`, {
                    method: 'GET',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                });
                if (res.ok) {
                    const data = await res.json();
                    setRequirementCache((prev) => ({
                        ...prev,
                        [progId]: data.entry_requirement || '',
                    }));
                } else if (res.status === 429) {
                    showToast('Terlalu banyak permintaan. Sila tunggu sebentar.');
                }
            } catch {
                // Keep graceful fallback
            } finally {
                setLoadingReqIds((prev) => ({ ...prev, [progId]: false }));
            }
        },
        [requirementCache, loadingReqIds]
    );

    // Server-side Inertia query helper
    const visitDirectory = useCallback(
        (overrides = {}) => {
            const next = {
                q: overrides.q !== undefined ? overrides.q : searchQuery,
                inst: overrides.inst !== undefined ? overrides.inst : selectedInst,
                level: overrides.level !== undefined ? overrides.level : selectedLevel,
                tag: overrides.tag !== undefined ? overrides.tag : selectedTag,
                riasec: overrides.riasec !== undefined ? overrides.riasec : selectedRiasec,
                chance: overrides.chance !== undefined ? overrides.chance : selectedChance,
                sort: overrides.sort !== undefined ? overrides.sort : selectedSort,
                view: overrides.view !== undefined ? overrides.view : viewMode,
                sim_merit: overrides.sim_merit !== undefined ? overrides.sim_merit : simulatedMerit,
                only_saved: overrides.only_saved !== undefined ? overrides.only_saved : onlySavedFilter,
                page: overrides.page !== undefined ? overrides.page : 1,
            };

            const params = {};
            if (next.q && next.q.trim()) params.q = next.q.trim();
            if (next.inst && next.inst !== 'all') params.inst = next.inst;
            if (next.level && next.level !== 'all') params.level = next.level;
            if (next.tag && next.tag !== 'all') params.tag = next.tag;
            if (next.riasec && next.riasec !== 'all') params.riasec = next.riasec;
            if (next.chance && next.chance !== 'all') params.chance = next.chance;
            if (next.sort) params.sort = next.sort;
            if (next.view && next.view !== 'grid') params.view = next.view;
            if (next.sim_merit !== null && next.sim_merit !== undefined) params.sim_merit = next.sim_merit;
            if (next.only_saved && shortlist.length > 0) {
                params.saved = shortlist.map((s) => s.id).join(',');
            }
            if (next.page && next.page > 1) params.page = next.page;

            router.get('/directory', params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [
            searchQuery,
            selectedInst,
            selectedLevel,
            selectedTag,
            selectedRiasec,
            selectedChance,
            selectedSort,
            viewMode,
            simulatedMerit,
            onlySavedFilter,
            shortlist,
        ]
    );

    const scheduleVisit = useCallback(
        (overrides, delay = 280) => {
            if (debounceRef.current) window.clearTimeout(debounceRef.current);
            debounceRef.current = window.setTimeout(() => {
                visitDirectory(overrides);
            }, delay);
        },
        [visitDirectory]
    );

    // Keyboard shortcut: press '/' or 'Ctrl+K' to focus instant search
    useEffect(() => {
        const onKeyDown = (e) => {
            const tag = document.activeElement?.tagName;
            const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            } else if (e.key === '/' && !isTyping) {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const userTopTraitNames = useMemo(
        () => (Array.isArray(userTopTraits) ? userTopTraits.map((t) => t.trait).filter(Boolean) : []),
        [userTopTraits]
    );

    const hollandCodeString = useMemo(
        () => userTopTraitNames.map((t) => RIASEC_META[t]?.code).filter(Boolean).join(''),
        [userTopTraitNames]
    );

    const universityByName = useMemo(() => {
        const map = new Map();
        (universities || []).forEach((u) => {
            if (u?.name) {
                map.set(u.name.trim().toLowerCase(), u);
            }
        });
        return map;
    }, [universities]);

    const getUniversity = (institutionName) =>
        resolveInstitutionMeta(institutionName, universityByName);

    const enrichItem = useCallback(
        (p) => {
            const uni = resolveInstitutionMeta(p.institution, universityByName);
            const chance = effectiveMeritScore
                ? calculateAdmissionChance(effectiveMeritScore, p.merit, p.notes)
                : null;
            const notesLower = (p.notes || '').toLowerCase();
            const types = getProgrammeRiasecTypes(p);

            return {
                ...p,
                entry_requirement: requirementCache[p.id] ?? p.entry_requirement ?? null,
                displayTitle: formatCourseTitle(p.name),
                uni,
                uniCode: uni?.code || 'IPTA',
                uniLogo: uni?.logo || null,
                primaryTrait: types[0] || 'Investigative',
                riasecTypes: types,
                isSTEM: notesLower.includes('stem'),
                isTVET: notesLower.includes('tvet'),
                isInterview: notesLower.includes('temuduga'),
                admissionChance: chance,
            };
        },
        [universityByName, effectiveMeritScore, requirementCache]
    );

    // Current server-paginated page slice enriched for glossy cards
    const paginatedProgrammes = useMemo(
        () => programmes.map(enrichItem),
        [programmes, enrichItem]
    );

    // Compared programmes enriched with latest simulated merit & on-demand requirements
    const comparedProgrammes = useMemo(
        () => comparedItems.map(enrichItem),
        [comparedItems, enrichItem]
    );

    const compareIdSet = useMemo(
        () => new Set(comparedItems.map((c) => c.id)),
        [comparedItems]
    );

    // Open single-programme dossier modal & fetch its entry_requirement on demand
    const openProgrammeDossier = (prog) => {
        setSelectedProgramme(prog);
        fetchProgrammeRequirement(prog.id);
    };

    // Open side-by-side comparison modal & fetch requirements on demand for the 1–3 compared items
    const openCompareModal = () => {
        comparedItems.forEach((item) => fetchProgrammeRequirement(item.id));
        setCompareModalOpen(true);
    };

    const handleToggleBookmark = (prog, e) => {
        if (e) e.stopPropagation();
        const res = toggleItem(prog);
        if (res.action === 'limit') {
            showToast(`Had maksimum ${res.max} Pilihan UPU telah dicapai.`);
        } else if (res.action === 'added') {
            showToast(`Disimpan ke Pilihan UPU (#${res.count}).`);
        } else {
            showToast('Dikeluarkan daripada Pilihan UPU.');
            if (onlySavedFilter && res.count === 0) {
                setOnlySavedFilter(false);
                visitDirectory({ only_saved: false, page: 1 });
            }
        }
    };

    const handleToggleCompare = (prog, e) => {
        if (e) e.stopPropagation();
        setComparedItems((prev) => {
            if (prev.some((item) => item.id === prog.id)) {
                return prev.filter((item) => item.id !== prog.id);
            }
            if (prev.length >= 3) {
                showToast('Maksimum 3 program boleh dibandingkan serentak.');
                return prev;
            }
            return [...prev, prog];
        });
    };

    const liveSelectedProgramme = useMemo(() => {
        if (!selectedProgramme) return null;
        return enrichItem(selectedProgramme);
    }, [selectedProgramme, enrichItem]);

    const activeUniversity = useMemo(
        () => (selectedInst !== 'all' ? getUniversity(selectedInst) : null),
        [selectedInst, universityByName]
    );

    const hasActiveFilters =
        Boolean(searchQuery.trim()) ||
        selectedInst !== 'all' ||
        selectedLevel !== 'all' ||
        selectedTag !== 'all' ||
        selectedRiasec !== 'all' ||
        selectedChance !== 'all' ||
        onlySavedFilter;

    const resetAllFilters = () => {
        setSearchQuery('');
        setSelectedInst('all');
        setSelectedLevel('all');
        setSelectedTag('all');
        setSelectedRiasec('all');
        setSelectedChance('all');
        setOnlySavedFilter(false);
        visitDirectory({
            q: '',
            inst: 'all',
            level: 'all',
            tag: 'all',
            riasec: 'all',
            chance: 'all',
            only_saved: false,
            page: 1,
        });
    };

    const safePage = pagination.current_page || 1;
    const totalPages = pagination.last_page || 1;
    const totalFiltered = pagination.total ?? paginatedProgrammes.length;

    const renderSimulatorBar = () =>
        simulatorOpen && (
            <div className="relative z-10 mt-6 pt-5 border-t border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-fade-in">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Simulator Merit SPM Langsung ("What-If")</span>
                    </div>
                    <p className="text-xs text-sky-100/80">
                        Gerakkan pelaras untuk melihat berapa kursus bertukar kepada{' '}
                        <strong className="text-emerald-300">
                            Peluang Tinggi ({facetCounts.tinggi})
                        </strong>{' '}
                        secara masa nyata.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 flex-1 max-w-xl">
                    <input
                        type="range"
                        min="35"
                        max="100"
                        step="0.5"
                        aria-label="Nilai merit simulasi"
                        value={effectiveMeritScore ?? 75}
                        onChange={(e) => {
                            const val = Number(e.target.value);
                            setSimulatedMerit(val);
                            const nextSort =
                                selectedSort === 'merit_desc' ? 'chance_desc' : selectedSort;
                            if (nextSort !== selectedSort) setSelectedSort(nextSort);
                            scheduleVisit({ sim_merit: val, sort: nextSort, page: 1 }, 240);
                        }}
                        className="flex-1 min-w-[140px] accent-amber-400 cursor-pointer h-2 rounded-lg bg-white/20"
                    />
                    <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-mono font-black text-xs tabular-nums min-w-[68px] text-center">
                        {Number(effectiveMeritScore ?? 75).toFixed(1)}%
                    </span>

                    <div className="flex items-center gap-1">
                        {[60, 75, 85, 93].map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                    setSimulatedMerit(preset);
                                    visitDirectory({ sim_merit: preset, page: 1 });
                                }}
                                className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-extrabold text-white transition cursor-pointer"
                            >
                                {preset}%
                            </button>
                        ))}
                        {isSimulating && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSimulatedMerit(null);
                                    visitDirectory({ sim_merit: null, page: 1 });
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-500/30 hover:bg-rose-500/50 text-[10px] font-extrabold text-rose-100 border border-rose-300/30 transition cursor-pointer"
                            >
                                {userMeritScore ? `Asal (${userMeritScore}%)` : 'Tutup'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );

    const renderActionPills = () => (
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {effectiveMeritScore ? (
                <button
                    type="button"
                    onClick={() => setSimulatorOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition cursor-pointer ${
                        isSimulating
                            ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/25'
                            : 'bg-emerald-400/15 hover:bg-emerald-400/25 text-emerald-200 border-emerald-400/30'
                    }`}
                    title="Klik untuk buka Simulator Merit What-If"
                >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                        {isSimulating ? 'Merit Simulasi' : 'Merit SPM'}:{' '}
                        <strong>{effectiveMeritScore}%</strong>
                    </span>
                    <SlidersHorizontal className="w-3 h-3 ml-0.5 opacity-80" />
                </button>
            ) : (
                <button
                    type="button"
                    onClick={() => {
                        setSimulatorOpen(true);
                        setSimulatedMerit(75);
                        visitDirectory({ sim_merit: 75, sort: 'chance_desc', page: 1 });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/18 text-white border border-white/20 text-xs font-bold transition cursor-pointer"
                >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>Uji Simulator Merit</span>
                </button>
            )}

            {hollandCodeString ? (
                <button
                    type="button"
                    onClick={() => {
                        const next = selectedRiasec === 'my_top' ? 'all' : 'my_top';
                        setSelectedRiasec(next);
                        visitDirectory({ riasec: next, page: 1 });
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition cursor-pointer ${
                        selectedRiasec === 'my_top'
                            ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/25'
                            : 'bg-violet-400/15 hover:bg-violet-400/25 text-violet-100 border-violet-300/30'
                    }`}
                >
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>
                        Kod Holland: <strong>{hollandCodeString}</strong>
                    </span>
                </button>
            ) : (
                <Link
                    href={isGuest ? '/kenali-riasec' : '/riasec'}
                    className="dir-action-link inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/18 !text-purple-100 border border-white/20 text-xs font-bold transition"
                >
                    <Compass className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                    <span>{isGuest ? 'Kenali RIASEC' : 'Ambil Ujian IMKS'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-75" />
                </Link>
            )}

            <button
                type="button"
                onClick={() => setShortlistDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-400/20 hover:bg-amber-400 hover:text-slate-950 text-amber-200 border border-amber-300/40 text-xs font-extrabold transition cursor-pointer"
            >
                <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                    Pilihan UPU ({shortlist.length}/{maxChoices})
                </span>
            </button>
        </div>
    );

    const directoryCatalogSections = (
        <>
                {/* 2. UNIFIED GLOSSY INSTITUTION CREST DOCK */}
                {universities.length > 0 && (
                    <section className="glossy-console rounded-[26px] p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                    Institusi Awam ({universities.length})
                                </h2>
                                {selectedInst !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedInst('all');
                                            visitDirectory({ inst: 'all', page: 1 });
                                        }}
                                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                                    >
                                        Papar Semua
                                    </button>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setExpandAllInstitutions((prev) => !prev)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-600 hover:text-indigo-700 bg-slate-100/80 hover:bg-indigo-50 border border-slate-200/80 transition cursor-pointer"
                            >
                                <span>{expandAllInstitutions ? 'Mod Jalur' : 'Bentang Semua'}</span>
                                {expandAllInstitutions ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                )}
                            </button>
                        </div>

                        <div
                            className={
                                expandAllInstitutions
                                    ? 'grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-11 gap-2.5'
                                    : 'dir-scroll-strip flex items-center gap-2.5 overflow-x-auto pb-2'
                            }
                        >
                            {universities.map((uni) => {
                                const isActive = selectedInst === uni.name;
                                const isDimmed = uni.matchCount === 0 && !isActive;

                                return (
                                    <button
                                        key={uni.id ?? uni.code}
                                        type="button"
                                        title={`${uni.name} (${uni.matchCount} kursus)`}
                                        onClick={() => {
                                            const next = isActive ? 'all' : uni.name;
                                            setSelectedInst(next);
                                            visitDirectory({ inst: next, page: 1 });
                                        }}
                                        className={`glossy-crest-tile group shrink-0 flex flex-col items-center justify-between rounded-2xl px-2 py-2 cursor-pointer ${
                                            expandAllInstitutions ? 'w-full h-[86px]' : 'w-[92px] h-[86px]'
                                        } ${
                                            isActive
                                                ? '!bg-indigo-950 !text-white ring-2 ring-indigo-500 shadow-lg shadow-indigo-950/20'
                                                : isDimmed
                                                ? 'opacity-45 hover:opacity-80'
                                                : 'hover:-translate-y-0.5 hover:shadow-md'
                                        }`}
                                    >
                                        <span
                                            className={`self-end px-1.5 py-0.5 rounded-full text-[9px] font-extrabold tabular-nums leading-tight ${
                                                isActive
                                                    ? 'bg-amber-400 text-slate-950'
                                                    : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-700'
                                            }`}
                                        >
                                            {uni.matchCount}
                                        </span>

                                        <div
                                            className={`w-14 h-9 rounded-lg flex items-center justify-center p-0.5 transition ${
                                                isActive ? 'bg-white shadow-xs' : ''
                                            }`}
                                        >
                                            {uni.logo ? (
                                                <img
                                                    src={uni.logo}
                                                    alt={uni.code}
                                                    loading="lazy"
                                                    className="max-h-full max-w-full object-contain"
                                                />
                                            ) : (
                                                <School className="w-5 h-5 text-slate-400" />
                                            )}
                                        </div>

                                        <span
                                            className={`text-[9.5px] font-extrabold tracking-tight leading-tight w-full text-center ${
                                                isActive ? 'text-amber-300' : 'text-slate-700'
                                            }`}
                                        >
                                            {uni.code}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* 3. SINGLE TACTILE COMMAND & HOLLAND FILTER CONSOLE */}
                <section className="glossy-console rounded-[26px] p-4 sm:p-5 space-y-3.5">
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Cari nama program, kod UPU (cth: UE4481001), atau singkatan UM / UITM / UPSI..."
                                value={searchQuery}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSearchQuery(val);
                                    scheduleVisit({ q: val, page: 1 }, 280);
                                }}
                                className="w-full pl-10 pr-12 py-2.5 rounded-2xl border border-slate-200/90 bg-white/90 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 shadow-2xs transition"
                            />
                            {searchQuery ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        visitDirectory({ q: '', page: 1 });
                                    }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                                    aria-label="Kosongkan carian"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            ) : (
                                <kbd className="hidden sm:inline-flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-mono font-bold text-slate-400 pointer-events-none">
                                    /
                                </kbd>
                            )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <div className="relative flex items-center flex-1 md:flex-initial">
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                                <select
                                    value={selectedSort}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedSort(val);
                                        visitDirectory({ sort: val, page: 1 });
                                    }}
                                    className="w-full md:w-60 pl-8 pr-7 py-2.5 rounded-2xl border border-slate-200/90 bg-white/90 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer whitespace-nowrap"
                                >
                                    {userTopTraitNames.length > 0 && (
                                        <option value="riasec_desc">Padanan RIASEC Terbaik</option>
                                    )}
                                    {effectiveMeritScore && (
                                        <option value="chance_desc">Peluang Kemasukan Terbaik</option>
                                    )}
                                    <option value="merit_desc">Merit Tertinggi → Terendah</option>
                                    <option value="merit_asc">Merit Terendah → Tertinggi</option>
                                    <option value="name_asc">Nama Program (A–Z)</option>
                                    <option value="code_asc">Kod UPU (A–Z)</option>
                                </select>
                            </div>

                            <div
                                className="inline-flex items-center p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80"
                                role="group"
                                aria-label="Tukar mod paparan"
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        setViewMode('grid');
                                        visitDirectory({ view: 'grid', page: 1 });
                                    }}
                                    title="Paparan Kad Kaca"
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                                        viewMode === 'grid'
                                            ? 'bg-white text-indigo-900 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    <LayoutGrid className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Kad</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setViewMode('ledger');
                                        visitDirectory({ view: 'ledger', page: 1 });
                                    }}
                                    title="Paparan Senarai Padat"
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                                        viewMode === 'ledger'
                                            ? 'bg-white text-indigo-900 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    <Rows3 className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Senarai</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Middle Row: Interactive Level, Track & Saved Shortlist Pills */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-200/60">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {[
                                { id: 'all', label: 'Semua', count: facetCounts.all },
                                { id: 'Diploma', label: 'Diploma', count: facetCounts.Diploma },
                                { id: 'Foundation', label: 'Asasi', count: facetCounts.Foundation },
                                { id: 'Certificate', label: 'Sijil', count: facetCounts.Certificate },
                            ].map((lvl) => {
                                const active = selectedLevel === lvl.id;
                                return (
                                    <button
                                        key={lvl.id}
                                        type="button"
                                        onClick={() => {
                                            const next = active && lvl.id !== 'all' ? 'all' : lvl.id;
                                            setSelectedLevel(next);
                                            visitDirectory({ level: next, page: 1 });
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                            active
                                                ? 'bg-[#18133d] text-white border-[#18133d] shadow-sm'
                                                : 'bg-white/85 text-slate-700 border-slate-200 hover:border-indigo-300'
                                        }`}
                                    >
                                        <span>{lvl.label}</span>
                                        <span
                                            className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                                                active
                                                    ? 'bg-white/20 text-amber-300'
                                                    : 'bg-slate-100 text-slate-500'
                                            }`}
                                        >
                                            {lvl.count}
                                        </span>
                                    </button>
                                );
                            })}

                            <span className="hidden sm:inline-block h-4 w-px bg-slate-200 mx-1" />

                            {[
                                { id: 'stem', label: 'STEM', count: facetCounts.stem, icon: Cpu },
                                { id: 'tvet', label: 'TVET', count: facetCounts.tvet, icon: Wrench },
                                { id: 'temuduga', label: 'Temu Duga', count: facetCounts.temuduga, icon: Mic },
                            ].map((tag) => {
                                const Icon = tag.icon;
                                const active = selectedTag === tag.id;
                                return (
                                    <button
                                        key={tag.id}
                                        type="button"
                                        onClick={() => {
                                            const next = active ? 'all' : tag.id;
                                            setSelectedTag(next);
                                            visitDirectory({ tag: next, page: 1 });
                                        }}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                            active
                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                : 'bg-white/80 text-slate-600 border-slate-200 hover:border-indigo-300'
                                        }`}
                                    >
                                        <Icon className="w-3 h-3 shrink-0" />
                                        <span>{tag.label}</span>
                                        <span
                                            className={`text-[10px] tabular-nums ${
                                                active ? 'text-indigo-100' : 'text-slate-400'
                                            }`}
                                        >
                                            {tag.count}
                                        </span>
                                    </button>
                                );
                            })}

                            {shortlist.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const next = !onlySavedFilter;
                                        setOnlySavedFilter(next);
                                        visitDirectory({ only_saved: next, page: 1 });
                                    }}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                        onlySavedFilter
                                            ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-sm'
                                            : 'bg-amber-50 text-amber-900 border-amber-200 hover:border-amber-400'
                                    }`}
                                >
                                    <BookmarkCheck className="w-3.5 h-3.5" />
                                    <span>Disimpan ({shortlist.length})</span>
                                </button>
                            )}
                        </div>

                        {effectiveMeritScore && (
                            <div className="flex flex-wrap items-center gap-1">
                                {[
                                    { id: 'tinggi', label: 'Peluang Tinggi', dot: 'bg-emerald-500' },
                                    { id: 'sederhana', label: 'Berdaya Saing', dot: 'bg-amber-500' },
                                    { id: 'sasaran', label: 'Sasaran', dot: 'bg-sky-500' },
                                ].map((ch) => {
                                    const active = selectedChance === ch.id;
                                    return (
                                        <button
                                            key={ch.id}
                                            type="button"
                                            onClick={() => {
                                                const next = active ? 'all' : ch.id;
                                                setSelectedChance(next);
                                                visitDirectory({ chance: next, page: 1 });
                                            }}
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                                                active
                                                    ? 'bg-slate-900 text-white border-slate-900'
                                                    : 'bg-white/80 text-slate-600 border-slate-200 hover:border-slate-400'
                                            }`}
                                        >
                                            <span className={`w-1.5 h-1.5 rounded-full ${ch.dot}`} />
                                            <span>{ch.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Bottom Row: Interactive Holland RIASEC Spectrum */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-200/60">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
                                RIASEC:
                            </span>

                            {userTopTraitNames.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const next = selectedRiasec === 'my_top' ? 'all' : 'my_top';
                                        setSelectedRiasec(next);
                                        visitDirectory({ riasec: next, page: 1 });
                                    }}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                                        selectedRiasec === 'my_top'
                                            ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-indigo-600 shadow-sm'
                                            : 'bg-violet-50 text-violet-800 border-violet-200 hover:border-violet-400'
                                    }`}
                                >
                                    <Compass className="w-3 h-3" />
                                    <span>Top 3 Saya ({hollandCodeString})</span>
                                </button>
                            )}

                            {RIASEC_ORDER.map((trait) => {
                                const meta = RIASEC_META[trait];
                                const theme = TRAIT_REFRACTION[trait];
                                const active = selectedRiasec === trait;
                                return (
                                    <button
                                        key={trait}
                                        type="button"
                                        onClick={() => {
                                            const next = active ? 'all' : trait;
                                            setSelectedRiasec(next);
                                            visitDirectory({ riasec: next, page: 1 });
                                        }}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition shadow-2xs cursor-pointer ${
                                            active ? theme.chipActive : theme.chipIdle
                                        }`}
                                    >
                                        <span className="font-black">{meta.code}</span>
                                        <span className="opacity-90">{meta.labelMs}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetAllFilters}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-extrabold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 transition cursor-pointer"
                            >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reset</span>
                            </button>
                        )}
                    </div>
                </section>

                {/* 4. GLOSSY COURSE CATALOGUE */}
                {paginatedProgrammes.length > 0 ? (
                    viewMode === 'grid' ? (
                        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {paginatedProgrammes.map((prog) => {
                                const theme =
                                    TRAIT_REFRACTION[prog.primaryTrait] || TRAIT_REFRACTION.Investigative;
                                const levelMeta = LEVEL_META[prog.level] || {
                                    label: prog.level,
                                    pillClass: 'bg-slate-100 text-slate-700 border-slate-200',
                                };
                                const hasNumericMerit = prog.merit && Number(prog.merit) > 0;
                                const meritValue = hasNumericMerit ? Number(prog.merit) : 0;
                                const saved = isSaved(prog.id);
                                const isCompared = compareIdSet.has(prog.id);

                                return (
                                    <article
                                        key={prog.id}
                                        role="button"
                                        tabIndex={0}
                                        onMouseMove={handleCardPointerMove}
                                        onClick={() => openProgrammeDossier(prog)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                openProgrammeDossier(prog);
                                            }
                                        }}
                                        className={`glossy-course-card rounded-[26px] flex flex-col justify-between cursor-pointer group focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                            isCompared ? 'ring-2 ring-indigo-500' : ''
                                        }`}
                                    >
                                        <div className="relative z-10 p-5 flex-1 flex flex-col justify-between gap-4">
                                            <div className="space-y-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200/90 p-1.5 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                                                            {prog.uniLogo ? (
                                                                <img
                                                                    src={prog.uniLogo}
                                                                    alt={prog.uniCode}
                                                                    loading="lazy"
                                                                    className="max-w-full max-h-full object-contain"
                                                                />
                                                            ) : (
                                                                <School className="w-5 h-5 text-indigo-600" />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="text-xs font-black text-indigo-950 tracking-tight">
                                                                    {prog.uniCode}
                                                                </span>
                                                                <span
                                                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${levelMeta.pillClass}`}
                                                                >
                                                                    {levelMeta.label}
                                                                </span>
                                                            </div>
                                                            <p className="text-[11px] font-medium text-slate-500 truncate">
                                                                {prog.institution}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <span className="px-2 py-1 rounded-lg text-[10px] font-mono font-extrabold bg-slate-900/90 text-amber-300 shadow-2xs">
                                                            {prog.code}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => handleToggleCompare(prog, e)}
                                                            title={
                                                                isCompared
                                                                    ? 'Keluarkan dari perbandingan'
                                                                    : 'Banding sebelah-menyebelah'
                                                            }
                                                            className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                                                isCompared
                                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                                    : 'bg-white/90 text-slate-400 hover:text-indigo-700 border-slate-200/80 hover:border-indigo-300'
                                                            }`}
                                                        >
                                                            <Scale className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => handleToggleBookmark(prog, e)}
                                                            title={
                                                                saved
                                                                    ? 'Disimpan dalam Pilihan UPU'
                                                                    : 'Simpan ke Pilihan UPU'
                                                            }
                                                            className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                                                saved
                                                                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs'
                                                                    : 'bg-white/90 text-slate-400 hover:text-amber-600 border-slate-200/80 hover:border-amber-300'
                                                            }`}
                                                        >
                                                            {saved ? (
                                                                <BookmarkCheck className="w-3.5 h-3.5" />
                                                            ) : (
                                                                <Bookmark className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>

                                                <h3 className="text-[15px] font-extrabold text-slate-900 group-hover:text-indigo-700 leading-snug transition-colors line-clamp-2">
                                                    {prog.displayTitle}
                                                </h3>

                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <RiasecBadges
                                                        programme={prog}
                                                        compact
                                                        showPrimaryTag={false}
                                                        showMatchScore={userTopTraitNames.length > 0}
                                                    />
                                                    {prog.isSTEM && (
                                                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-500/10 text-emerald-800 border border-emerald-300/60">
                                                            STEM
                                                        </span>
                                                    )}
                                                    {prog.isTVET && (
                                                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-500/12 text-amber-900 border border-amber-300/60">
                                                            TVET
                                                        </span>
                                                    )}
                                                    {prog.isInterview && (
                                                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-purple-500/10 text-purple-800 border border-purple-300/60">
                                                            Temu Duga
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="glossy-merit-well rounded-2xl p-3 space-y-2">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-baseline gap-1.5">
                                                        <span className="text-[11px] font-bold text-slate-500">
                                                            Merit
                                                        </span>
                                                        {hasNumericMerit ? (
                                                            <span className="text-sm font-black text-slate-900 tabular-nums">
                                                                {meritValue.toFixed(2)}%
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs font-extrabold text-purple-700">
                                                                {prog.isInterview
                                                                    ? 'Temu Duga Khas'
                                                                    : 'Syarat Kelayakan Asas'}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-1.5">
                                                        {prog.admissionChance && (
                                                            <span
                                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${prog.admissionChance.badgeClass}`}
                                                            >
                                                                <span
                                                                    className={`w-1.5 h-1.5 rounded-full ${prog.admissionChance.indicatorClass}`}
                                                                />
                                                                {prog.admissionChance.shortLabel}
                                                            </span>
                                                        )}

                                                        <span className="w-6 h-6 rounded-lg bg-white group-hover:bg-indigo-600 text-slate-400 group-hover:text-white border border-slate-200/80 group-hover:border-indigo-600 flex items-center justify-center transition-colors shadow-2xs">
                                                            <ArrowUpRight className="w-3.5 h-3.5" />
                                                        </span>
                                                    </div>
                                                </div>

                                                {hasNumericMerit && (
                                                    <div className="relative h-2 rounded-full glossy-liquid-track overflow-visible">
                                                        <div
                                                            className={`h-full rounded-full bg-gradient-to-r ${theme.meter} glossy-liquid-fill transition-all duration-500`}
                                                            style={{
                                                                width: `${Math.min(100, Math.max(8, meritValue))}%`,
                                                            }}
                                                        />
                                                        {effectiveMeritScore && (
                                                            <div
                                                                title={`Merit ${
                                                                    isSimulating ? 'Simulasi' : 'Anda'
                                                                }: ${effectiveMeritScore}%`}
                                                                className={`absolute -top-1 w-1.5 h-4 rounded-full ring-2 ring-white shadow-sm transition-all duration-300 ${
                                                                    isSimulating
                                                                        ? 'bg-amber-500'
                                                                        : 'bg-slate-950'
                                                                }`}
                                                                style={{
                                                                    left: `calc(${Math.min(
                                                                        99,
                                                                        Math.max(1, Number(effectiveMeritScore))
                                                                    )}% - 3px)`,
                                                                }}
                                                            />
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>
                    ) : (
                        <section className="space-y-2.5">
                            {paginatedProgrammes.map((prog) => {
                                const theme =
                                    TRAIT_REFRACTION[prog.primaryTrait] || TRAIT_REFRACTION.Investigative;
                                const levelMeta = LEVEL_META[prog.level] || {
                                    label: prog.level,
                                    pillClass: 'bg-slate-100 text-slate-700 border-slate-200',
                                };
                                const hasNumericMerit = prog.merit && Number(prog.merit) > 0;
                                const meritValue = hasNumericMerit ? Number(prog.merit) : 0;
                                const saved = isSaved(prog.id);
                                const isCompared = compareIdSet.has(prog.id);

                                return (
                                    <div
                                        key={prog.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => openProgrammeDossier(prog)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                openProgrammeDossier(prog);
                                            }
                                        }}
                                        className={`glossy-ledger-row rounded-2xl p-3.5 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                            isCompared ? 'ring-2 ring-indigo-500' : ''
                                        }`}
                                    >
                                        <div className="relative z-10 flex items-center gap-3.5 min-w-0 flex-1">
                                            <div
                                                className={`w-1 self-stretch rounded-full bg-gradient-to-b ${theme.bar} shrink-0`}
                                            />
                                            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/90 p-1 flex items-center justify-center shrink-0 shadow-2xs">
                                                {prog.uniLogo ? (
                                                    <img
                                                        src={prog.uniLogo}
                                                        alt={prog.uniCode}
                                                        loading="lazy"
                                                        className="max-w-full max-h-full object-contain"
                                                    />
                                                ) : (
                                                    <School className="w-4 h-4 text-indigo-600" />
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-black bg-slate-900 text-amber-300">
                                                        {prog.code}
                                                    </span>
                                                    <span className="text-[11px] font-extrabold text-indigo-900">
                                                        {prog.uniCode}
                                                    </span>
                                                    <span
                                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${levelMeta.pillClass}`}
                                                    >
                                                        {levelMeta.label}
                                                    </span>
                                                    {prog.isSTEM && (
                                                        <span className="text-[10px] font-extrabold text-emerald-700">
                                                            &bull; STEM
                                                        </span>
                                                    )}
                                                    {prog.isTVET && (
                                                        <span className="text-[10px] font-extrabold text-amber-700">
                                                            &bull; TVET
                                                        </span>
                                                    )}
                                                    {prog.isInterview && (
                                                        <span className="text-[10px] font-extrabold text-purple-700">
                                                            &bull; Temu Duga
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 truncate transition-colors">
                                                    {prog.displayTitle}
                                                </h3>
                                            </div>
                                        </div>

                                        <div className="relative z-10 flex items-center justify-between md:justify-end gap-2.5 pl-5 md:pl-0 shrink-0">
                                            <RiasecBadges
                                                programme={prog}
                                                compact
                                                showPrimaryTag={false}
                                                showMatchScore={false}
                                            />

                                            <div className="text-right min-w-[78px]">
                                                {hasNumericMerit ? (
                                                    <span className="text-sm font-black text-slate-900 tabular-nums">
                                                        {meritValue.toFixed(2)}%
                                                    </span>
                                                ) : (
                                                    <span className="text-[11px] font-bold text-purple-700">
                                                        {prog.isInterview ? 'Temu Duga' : 'Syarat Asas'}
                                                    </span>
                                                )}
                                                {prog.admissionChance && (
                                                    <div className="text-[10px] font-extrabold text-slate-500">
                                                        {prog.admissionChance.shortLabel}
                                                    </div>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={(e) => handleToggleCompare(prog, e)}
                                                title="Banding sebelah-menyebelah"
                                                className={`p-1.5 rounded-xl border transition cursor-pointer ${
                                                    isCompared
                                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                                        : 'bg-white text-slate-400 hover:text-indigo-700 border-slate-200'
                                                }`}
                                            >
                                                <Scale className="w-3.5 h-3.5" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={(e) => handleToggleBookmark(prog, e)}
                                                title="Simpan ke Pilihan UPU"
                                                className={`p-1.5 rounded-xl border transition cursor-pointer ${
                                                    saved
                                                        ? 'bg-amber-400 text-slate-950 border-amber-400'
                                                        : 'bg-white text-slate-400 hover:text-amber-600 border-slate-200'
                                                }`}
                                            >
                                                {saved ? (
                                                    <BookmarkCheck className="w-3.5 h-3.5" />
                                                ) : (
                                                    <Bookmark className="w-3.5 h-3.5" />
                                                )}
                                            </button>

                                            <span className="w-7 h-7 rounded-xl bg-white group-hover:bg-indigo-600 text-slate-400 group-hover:text-white border border-slate-200 flex items-center justify-center transition-colors shrink-0">
                                                <ArrowUpRight className="w-3.5 h-3.5" />
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </section>
                    )
                ) : (
                    <div className="glossy-console rounded-[28px] p-12 text-center space-y-3">
                        <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                        <h3 className="text-base font-extrabold text-slate-800">
                            Tiada program sepadan dengan gabungan penapis ini
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                            Cuba pilih institusi lain pada dok logo di atas atau kosongkan penapis aktif.
                        </p>
                        <button
                            type="button"
                            onClick={resetAllFilters}
                            className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18133d] hover:bg-indigo-900 text-white text-xs font-extrabold shadow transition cursor-pointer"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Papar Semula Semua Program</span>
                        </button>
                    </div>
                )}

                {/* 5. SERVER-SIDE PAGINATION BAR */}
                {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                        <span className="text-xs font-semibold text-slate-500">
                            Halaman <strong className="text-slate-800">{safePage}</strong> daripada{' '}
                            <strong className="text-slate-800">{totalPages}</strong>
                        </span>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => visitDirectory({ page: Math.max(1, safePage - 1) })}
                                disabled={safePage === 1}
                                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:pointer-events-none transition shadow-2xs cursor-pointer"
                                aria-label="Halaman sebelumnya"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter(
                                    (page) =>
                                        page === 1 ||
                                        page === totalPages ||
                                        Math.abs(page - safePage) <= 1
                                )
                                .map((page, idx, arr) => {
                                    const prevPage = arr[idx - 1];
                                    const showEllipsis = prevPage && page - prevPage > 1;
                                    return (
                                        <React.Fragment key={page}>
                                            {showEllipsis && (
                                                <span className="px-1.5 text-xs text-slate-400 font-bold">
                                                    &hellip;
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => visitDirectory({ page })}
                                                className={`w-9 h-9 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                                                    safePage === page
                                                        ? 'bg-[#18133d] text-amber-300 shadow-md'
                                                        : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        </React.Fragment>
                                    );
                                })}

                            <button
                                type="button"
                                onClick={() => visitDirectory({ page: Math.min(totalPages, safePage + 1) })}
                                disabled={safePage === totalPages}
                                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:pointer-events-none transition shadow-2xs cursor-pointer"
                                aria-label="Halaman seterusnya"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}

                {/* FLOATING GLOSSY COMPARISON DOCK */}
                {comparedProgrammes.length > 0 && (
                    <div className="fixed bottom-16 md:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-2xl bg-[#130f30]/95 backdrop-blur-xl text-white rounded-2xl px-4 py-3 shadow-2xl border border-indigo-400/35 flex flex-wrap items-center justify-between gap-3 animate-scale-up">
                        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-x-auto">
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-300 shrink-0 mr-1">
                                <Scale className="w-4 h-4" />
                                <span>Banding ({comparedProgrammes.length}/3):</span>
                            </span>

                            {comparedProgrammes.map((cp) => (
                                <span
                                    key={cp.id}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/12 border border-white/15 text-[11px] font-bold shrink-0"
                                >
                                    {cp.uniLogo && (
                                        <img
                                            src={cp.uniLogo}
                                            alt={cp.uniCode}
                                            className="w-4 h-4 rounded-sm bg-white p-0.5 object-contain"
                                        />
                                    )}
                                    <span className="font-mono text-amber-300">{cp.code}</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setComparedItems((prev) =>
                                                prev.filter((item) => item.id !== cp.id)
                                            )
                                        }
                                        className="text-slate-300 hover:text-white cursor-pointer"
                                        aria-label="Buang"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => setComparedItems([])}
                                className="text-[11px] font-bold text-slate-300 hover:text-white px-2 py-1 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={openCompareModal}
                                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow transition cursor-pointer"
                            >
                                Bandingkan Sekarang
                            </button>
                        </div>
                    </div>
                )}

                {/* SIDE-BY-SIDE COMPARISON MODAL */}
                <ProgrammeCompareModal
                    open={compareModalOpen}
                    onClose={() => setCompareModalOpen(false)}
                    programmes={comparedProgrammes}
                    onRemoveProgramme={(id) => {
                        setComparedItems((prev) => {
                            const next = prev.filter((item) => item.id !== id);
                            if (next.length === 0) setCompareModalOpen(false);
                            return next;
                        });
                    }}
                    onClearAll={() => {
                        setComparedItems([]);
                        setCompareModalOpen(false);
                    }}
                    effectiveMeritScore={effectiveMeritScore}
                    hasRiasecProfile={userTopTraitNames.length > 0}
                    isSavedFn={isSaved}
                    onToggleSave={(prog) => handleToggleBookmark(prog)}
                />

                {/* PERSISTENT UPU 1–12 SHORTLIST DRAWER */}
                <UpuShortlistDrawer
                    open={shortlistDrawerOpen}
                    onClose={() => setShortlistDrawerOpen(false)}
                    shortlist={shortlist}
                    maxChoices={maxChoices}
                    onMoveItem={moveItem}
                    onRemoveItem={removeItem}
                    onClearAll={clearShortlist}
                    formatSlipText={formatSlipText}
                    effectiveMeritScore={effectiveMeritScore}
                />

                {/* 6. DE-DUPLICATED GLOSSY PROGRAMME DOSSIER MODAL (On-Demand Entry Requirement) */}
                <ModalPortal
                    open={Boolean(liveSelectedProgramme)}
                    onClose={() => setSelectedProgramme(null)}
                    ariaLabel={
                        liveSelectedProgramme
                            ? `Butiran Program ${liveSelectedProgramme.displayTitle}`
                            : 'Butiran Program'
                    }
                >
                    {liveSelectedProgramme && (
                        <div className="bg-white/98 backdrop-blur-xl rounded-[28px] max-w-2xl w-full overflow-hidden shadow-2xl border border-white max-h-[90vh] flex flex-col animate-scale-up my-auto">
                            <div
                                className={`h-2 w-full bg-gradient-to-r ${
                                    (
                                        TRAIT_REFRACTION[liveSelectedProgramme.primaryTrait] ||
                                        TRAIT_REFRACTION.Investigative
                                    ).bar
                                }`}
                            />

                            <div className="p-6 md:p-7 overflow-y-auto space-y-5">
                                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                                    <div className="flex items-start gap-3.5 min-w-0">
                                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0 shadow-sm">
                                            {liveSelectedProgramme.uniLogo ? (
                                                <img
                                                    src={liveSelectedProgramme.uniLogo}
                                                    alt={liveSelectedProgramme.institution}
                                                    className="max-w-full max-h-full object-contain"
                                                />
                                            ) : (
                                                <School className="w-6 h-6 text-indigo-600" />
                                            )}
                                        </div>

                                        <div className="space-y-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="px-2 py-0.5 rounded-md text-xs font-mono font-black bg-slate-900 text-amber-300">
                                                    {liveSelectedProgramme.code}
                                                </span>
                                                <span
                                                    className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold border ${
                                                        (
                                                            LEVEL_META[liveSelectedProgramme.level] || {
                                                                pillClass:
                                                                    'bg-slate-100 text-slate-700 border-slate-200',
                                                            }
                                                        ).pillClass
                                                    }`}
                                                >
                                                    {LEVEL_META[liveSelectedProgramme.level]?.label ||
                                                        liveSelectedProgramme.level}
                                                </span>
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600">
                                                    <Clock className="w-3 h-3" />
                                                    {getEstimatedDuration(liveSelectedProgramme.level)}
                                                </span>
                                            </div>

                                            <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                                                {liveSelectedProgramme.displayTitle}
                                            </h3>

                                            <p className="text-xs font-bold text-indigo-700">
                                                {liveSelectedProgramme.institution}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedProgramme(null)}
                                        className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer shrink-0"
                                        aria-label="Tutup modal"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="glossy-merit-well rounded-2xl p-4 space-y-3 border border-slate-200/70">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                                                Purata Merit Kemasukan UPU
                                            </span>
                                            <span className="text-xl font-black text-slate-900 tabular-nums">
                                                {liveSelectedProgramme.merit &&
                                                Number(liveSelectedProgramme.merit) > 0
                                                    ? `${Number(liveSelectedProgramme.merit).toFixed(2)}%`
                                                    : liveSelectedProgramme.isInterview
                                                    ? 'Kemasukan Temu Duga Khas'
                                                    : 'Kelayakan Syarat Asas'}
                                            </span>
                                        </div>

                                        {liveSelectedProgramme.admissionChance ? (
                                            <div className="text-right">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${liveSelectedProgramme.admissionChance.badgeClass}`}
                                                >
                                                    <span
                                                        className={`w-2 h-2 rounded-full ${liveSelectedProgramme.admissionChance.indicatorClass}`}
                                                    />
                                                    {liveSelectedProgramme.admissionChance.shortLabel} (
                                                    {liveSelectedProgramme.admissionChance.diffFormatted})
                                                </span>
                                                <span className="block text-[11px] font-bold text-slate-500 mt-1">
                                                    Merit {isSimulating ? 'Simulasi' : 'SPM Anda'}:{' '}
                                                    {effectiveMeritScore}%
                                                </span>
                                            </div>
                                        ) : (
                                            <Link
                                                href="/spm-results"
                                                className="text-xs font-extrabold text-indigo-600 hover:text-indigo-800 underline"
                                            >
                                                Semak peluang dengan Merit SPM →
                                            </Link>
                                        )}
                                    </div>

                                    {liveSelectedProgramme.admissionChance && (
                                        <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200/70">
                                            {liveSelectedProgramme.admissionChance.description}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                        <Compass className="w-3.5 h-3.5 text-indigo-600" />
                                        Profil Keserasian Holland RIASEC
                                    </span>
                                    <RiasecBadges
                                        programme={liveSelectedProgramme}
                                        showPrimaryTag
                                        showMatchScore={userTopTraitNames.length > 0}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                        Syarat Kelayakan Minimum SPM
                                    </h4>
                                    {loadingReqIds[liveSelectedProgramme.id] ? (
                                        <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 space-y-2">
                                            <div className="h-3 w-5/6 rounded animate-shimmer" />
                                            <div className="h-3 w-2/3 rounded animate-shimmer" />
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-medium">
                                            {cleanRequirementText(liveSelectedProgramme.entry_requirement)}
                                        </div>
                                    )}
                                </div>

                                <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const inst = liveSelectedProgramme.institution;
                                            setSelectedProgramme(null);
                                            setSelectedInst(inst);
                                            visitDirectory({ inst, page: 1 });
                                        }}
                                        className="text-xs font-extrabold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                                    >
                                        Semua program {liveSelectedProgramme.uniCode} →
                                    </button>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleCompare(liveSelectedProgramme)}
                                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                                compareIdSet.has(liveSelectedProgramme.id)
                                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                                    : 'bg-slate-100 hover:bg-indigo-50 text-slate-700 border-slate-200'
                                            }`}
                                        >
                                            <Scale className="w-3.5 h-3.5" />
                                            <span>
                                                {compareIdSet.has(liveSelectedProgramme.id)
                                                    ? 'Dalam Perbandingan'
                                                    : 'Bandingkan'}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleToggleBookmark(liveSelectedProgramme)}
                                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition shadow-xs cursor-pointer ${
                                                isSaved(liveSelectedProgramme.id)
                                                    ? 'bg-amber-400 text-slate-950'
                                                    : 'bg-[#18133d] hover:bg-indigo-900 text-amber-300'
                                            }`}
                                        >
                                            {isSaved(liveSelectedProgramme.id) ? (
                                                <>
                                                    <BookmarkCheck className="w-3.5 h-3.5" />
                                                    <span>Disimpan</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Bookmark className="w-3.5 h-3.5" />
                                                    <span>Simpan Pilihan UPU</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </ModalPortal>
        </>
    );

    const floatingToast = toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 px-4 py-2.5 rounded-2xl bg-[#18133d] text-white text-xs font-extrabold shadow-xl border border-indigo-400/30 flex items-center gap-2 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span>{toastMessage}</span>
        </div>
    );

    // Public Guest View — Seamless Editorial LandingLayout with Top Nav
    if (isGuest) {
        return (
            <LandingLayout
                activePage="directory"
                glideNav={false}
                footerTag="DIREKTORI KURSUS · UPU · UNIWISE"
            >
                <Head title="Direktori Kursus IPTA & TVET — UniWise" />
                {floatingToast}

                <main className="dir-page">
                    {/* 1. Full-bleed Editorial Hero */}
                    <header className="dir-hero">
                        <div className="dir-hero-grid" aria-hidden="true" />
                        <div className="dir-container relative z-10">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                                <div className="space-y-4 max-w-2xl">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="px-3 py-1 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-[0.18em] bg-white/10 text-amber-300 border border-white/15">
                                            Katalog UPU &bull; Lepasan SPM
                                        </span>
                                        {activeUniversity && (
                                            <span className="px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider bg-sky-400/20 text-sky-200 border border-sky-300/30">
                                                {activeUniversity.type}
                                            </span>
                                        )}
                                    </div>

                                    <h1 className="dir-hero-title">
                                        {activeUniversity ? (
                                            activeUniversity.name
                                        ) : (
                                            <>
                                                Direktori <span className="dir-hero-accent">Kursus</span>
                                                <br />
                                                IPTA &amp; TVET.
                                            </>
                                        )}
                                    </h1>

                                    <p className="dir-hero-sub">
                                        {activeUniversity
                                            ? `Meneroka ${totalFiltered} program pengajian di ${activeUniversity.name}. Tapis mengikut tahap pengajian, kod RIASEC Holland, atau simulasi merit SPM anda.`
                                            : 'Terokai program Diploma, Asasi dan Sijil daripada IPTA serta institusi TVET awam Malaysia. Bandingkan kursus, semak merit dan susun Pilihan UPU anda secara percuma.'}
                                    </p>

                                    {renderActionPills()}
                                </div>

                                {/* Right Spotlight: Active University or Live Stat Tiles */}
                                {activeUniversity ? (
                                    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-5 lg:min-w-[340px] shadow-2xl">
                                        <div className="w-16 h-16 rounded-2xl bg-white p-2 flex items-center justify-center shrink-0 shadow-lg">
                                            {activeUniversity.logo ? (
                                                <img
                                                    src={activeUniversity.logo}
                                                    alt={activeUniversity.name}
                                                    className="max-w-full max-h-full object-contain"
                                                />
                                            ) : (
                                                <School className="w-7 h-7 text-slate-700" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1 space-y-1.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-black tracking-wide text-amber-300 font-mono">
                                                    {activeUniversity.code}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedInst('all');
                                                        visitDirectory({ inst: 'all', page: 1 });
                                                    }}
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-200 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full transition cursor-pointer"
                                                >
                                                    <X className="w-3 h-3" /> Semua
                                                </button>
                                            </div>
                                            <div className="text-xs text-slate-200 font-semibold">
                                                <strong className="text-white text-base tabular-nums">
                                                    {totalFiltered}
                                                </strong>{' '}
                                                program sepadan
                                            </div>
                                            {meritRange && (
                                                <div className="text-[11px] text-amber-200/90 font-mono">
                                                    Merit {meritRange.min}% – {meritRange.max}%
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="dir-hero-stats lg:min-w-[340px] shrink-0">
                                        <div className="dir-stat-tile">
                                            <span className="dir-stat-label">Jumlah Kursus</span>
                                            <span className="dir-stat-value text-white tabular-nums">
                                                {totalCatalogCount}
                                            </span>
                                        </div>
                                        <div className="dir-stat-tile">
                                            <span className="dir-stat-label">Institusi Awam</span>
                                            <span className="dir-stat-value text-amber-300 tabular-nums">
                                                {universities.length}
                                            </span>
                                        </div>
                                        <div className="dir-stat-tile">
                                            <span className="dir-stat-label">Paparan Aktif</span>
                                            <span className="dir-stat-value text-violet-200 tabular-nums">
                                                {totalFiltered}
                                            </span>
                                        </div>
                                        <div className="dir-stat-tile">
                                            <span className="dir-stat-label">
                                                {effectiveMeritScore ? 'Peluang Tinggi' : 'Julat Merit'}
                                            </span>
                                            <span
                                                className={`dir-stat-value tabular-nums ${
                                                    effectiveMeritScore
                                                        ? 'text-emerald-300'
                                                        : 'text-sky-200 !text-lg'
                                                }`}
                                            >
                                                {effectiveMeritScore
                                                    ? `${facetCounts.tinggi} kursus`
                                                    : meritRange
                                                    ? `${meritRange.min}%–${meritRange.max}%`
                                                    : 'Terbuka'}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {renderSimulatorBar()}
                        </div>
                    </header>

                    {/* 2. Overlapping Filter & Catalogue Deck */}
                    <div className="dir-container dir-body-overlap space-y-5">
                        {directoryCatalogSections}

                        {/* Editorial Bottom CTA for Guests */}
                        <section className="dir-cta-band p-7 sm:p-10 text-white mt-8">
                            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                <div className="space-y-2.5 max-w-xl">
                                    <span className="inline-block font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-amber-300">
                                        Padanan Peribadi Percuma
                                    </span>
                                    <h2
                                        className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight"
                                        style={{ fontFamily: 'var(--dir-font-display)' }}
                                    >
                                        Mahu tahu kursus mana paling layak dengan keputusan SPM anda?
                                    </h2>
                                    <p className="text-sm text-indigo-100/80 leading-relaxed">
                                        Daftar akaun percuma untuk simpan gred SPM, lengkapkan ujian minat
                                        kerjaya IMKS 2013 (RIASEC), dan susun padanan kursus UPU secara automatik.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 shrink-0">
                                    <Link
                                        href="/register"
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 !text-slate-950 text-sm font-extrabold shadow-lg shadow-amber-400/20 transition"
                                    >
                                        <span>Daftar Akaun Percuma</span>
                                        <ArrowUpRight className="w-4 h-4" />
                                    </Link>
                                    <Link
                                        href="/kenali-riasec"
                                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/18 !text-white border border-white/25 text-sm font-bold transition"
                                    >
                                        <span>Kenali RIASEC</span>
                                    </Link>
                                </div>
                            </div>
                        </section>
                    </div>
                </main>
            </LandingLayout>
        );
    }

    // Authenticated Student View — Keep Sidebar Dashboard Layout
    return (
        <UserLayout activePage="directory">
            <Head title="Direktori Kursus IPTA & TVET - UniWise" />
            {floatingToast}

            <div className="space-y-5 max-w-7xl mx-auto pb-16">
                {/* 1. EDITORIAL SPLIT MASTHEAD + DYNAMIC INSTITUTION SPOTLIGHT */}
                <section className="glossy-dark-stage rounded-[28px] p-6 md:p-8 text-white overflow-hidden">
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-3 max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-extrabold uppercase tracking-[0.18em] bg-white/10 text-amber-300 border border-white/15">
                                    Katalog UPU &bull; Lepasan SPM
                                </span>
                                {activeUniversity && (
                                    <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-sky-400/20 text-sky-200 border border-sky-300/30">
                                        {activeUniversity.type}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-2xl sm:text-3xl md:text-[34px] font-black tracking-tight text-white leading-[1.15]">
                                {activeUniversity
                                    ? activeUniversity.name
                                    : 'Direktori Kursus IPTA & TVET Awam'}
                            </h1>

                            {renderActionPills()}
                        </div>

                        {activeUniversity ? (
                            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 lg:min-w-[330px] shadow-inner">
                                <div className="w-16 h-16 rounded-2xl bg-white p-2 flex items-center justify-center shrink-0 shadow-lg">
                                    {activeUniversity.logo ? (
                                        <img
                                            src={activeUniversity.logo}
                                            alt={activeUniversity.name}
                                            className="max-w-full max-h-full object-contain"
                                        />
                                    ) : (
                                        <School className="w-7 h-7 text-slate-700" />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-black tracking-wide text-amber-300 font-mono">
                                            {activeUniversity.code}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedInst('all');
                                                visitDirectory({ inst: 'all', page: 1 });
                                            }}
                                            className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-200 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded-lg transition cursor-pointer"
                                        >
                                            <X className="w-3 h-3" /> Semua
                                        </button>
                                    </div>
                                    <div className="text-xs text-slate-200 font-semibold">
                                        <strong className="text-white text-sm">{totalFiltered}</strong> program
                                        sepadan
                                        {meritRange && (
                                            <span className="text-sky-200/90">
                                                {' '}
                                                &bull; Merit {meritRange.min}%–{meritRange.max}%
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-5 bg-white/8 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3.5 shrink-0">
                                <div>
                                    <span className="block text-[10px] font-bold uppercase tracking-widest text-sky-200/80">
                                        Paparan Aktif
                                    </span>
                                    <div className="flex items-baseline gap-1.5">
                                        <span className="text-2xl font-black text-white tabular-nums">
                                            {totalFiltered}
                                        </span>
                                        <span className="text-xs text-sky-200/80 font-semibold">
                                            / {totalCatalogCount} kursus
                                        </span>
                                    </div>
                                </div>
                                <div className="h-9 w-px bg-white/15" />
                                <div>
                                    <span className="block text-[10px] font-bold uppercase tracking-widest text-sky-200/80">
                                        {effectiveMeritScore ? 'Peluang Tinggi' : 'Julat Merit UPU'}
                                    </span>
                                    {effectiveMeritScore ? (
                                        <span className="text-lg font-black text-emerald-300 tabular-nums">
                                            {facetCounts.tinggi} kursus
                                        </span>
                                    ) : (
                                        <span className="text-sm font-black text-amber-300 tabular-nums">
                                            {meritRange ? `${meritRange.min}% – ${meritRange.max}%` : 'Syarat Terbuka'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {renderSimulatorBar()}
                </section>

                {directoryCatalogSections}
            </div>
        </UserLayout>
    );
}
