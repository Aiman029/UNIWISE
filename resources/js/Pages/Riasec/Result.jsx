import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import '../../../css/directory-editorial.css';
import RiasecRadarChart from '@/Components/RiasecRadarChart';
import RiasecBadges from '@/Components/RiasecBadges';
import ImksBreakdownCard from '@/Components/ImksBreakdownCard';
import InfoTooltip from '@/Components/InfoTooltip';
import ModalPortal from '@/Components/ModalPortal';
import ProgrammeCompareModal from '@/Components/ProgrammeCompareModal';
import UpuShortlistDrawer from '@/Components/UpuShortlistDrawer';
import { calculateAdmissionChance } from '@/Utils/admissionChance';
import { resolveInstitutionMeta, formatCourseTitle } from '@/Utils/institutions';
import { useUpuShortlist } from '@/Utils/upuShortlist';
import {
    RIASEC_META,
    RIASEC_ORDER,
    computeTopTraitsFromScores,
    formatHollandCode,
    getProgrammeRiasecTypes,
} from '@/Utils/riasec';
import {
    Award,
    CheckCircle2,
    BookOpen,
    Info,
    ArrowRight,
    ArrowDown,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ChevronDown,
    School,
    X,
    FileText,
    Search,
    SlidersHorizontal,
    Sparkles,
    TrendingUp,
    Compass,
    Bookmark,
    BookmarkCheck,
    Scale,
    RotateCcw,
} from 'lucide-react';

const PROGRAMS_PER_PAGE = 10;

const CHANCE_BAR_COLOR = {
    tinggi: 'bg-emerald-500',
    sederhana: 'bg-amber-400',
    sasaran: 'bg-sky-500',
    temuduga: 'bg-purple-500',
    terbuka: 'bg-purple-500',
};

const RIASEC_CHIP_THEME = {
    Realistic: {
        active: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
        idle: 'bg-white text-emerald-800 border-emerald-200 hover:border-emerald-400',
    },
    Investigative: {
        active: 'bg-sky-600 text-white border-sky-600 shadow-xs',
        idle: 'bg-white text-sky-800 border-sky-200 hover:border-sky-400',
    },
    Artistic: {
        active: 'bg-purple-600 text-white border-purple-600 shadow-xs',
        idle: 'bg-white text-purple-800 border-purple-200 hover:border-purple-400',
    },
    Social: {
        active: 'bg-rose-600 text-white border-rose-600 shadow-xs',
        idle: 'bg-white text-rose-800 border-rose-200 hover:border-rose-400',
    },
    Enterprising: {
        active: 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs',
        idle: 'bg-white text-amber-900 border-amber-200 hover:border-amber-400',
    },
    Conventional: {
        active: 'bg-indigo-600 text-white border-indigo-600 shadow-xs',
        idle: 'bg-white text-indigo-800 border-indigo-200 hover:border-indigo-400',
    },
};

export default function Result({
    sessionId,
    dominantTrait,
    topTraits = [],
    traitInfo = {},
    riasecScores = {},
    imksResult = null,
    meritScore = 0,
    programmes = [],
}) {
    const { auth } = usePage().props;
    const scoreMax = imksResult ? 10 : 5;
    const [selectedProgramme, setSelectedProgramme] = useState(null);
    const [shortlistOpen, setShortlistOpen] = useState(false);
    const [compareIds, setCompareIds] = useState([]);
    const [compareModalOpen, setCompareModalOpen] = useState(false);
    const {
        shortlist,
        maxChoices,
        isSaved,
        toggleItem,
        moveItem,
        removeItem,
        clearAll,
        formatSlipText,
    } = useUpuShortlist(auth?.user?.id);

    // Search and Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedInst, setSelectedInst] = useState('all');
    const [selectedLevel, setSelectedLevel] = useState('all');
    const [selectedChance, setSelectedChance] = useState('all');
    const [selectedRiasec, setSelectedRiasec] = useState('all');
    const [selectedSort, setSelectedSort] = useState('riasec_desc');
    const [expandAllInstitutions, setExpandAllInstitutions] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const listTopRef = useRef(null);

    // Resolved Top 2 / Top 3 student traits
    const resolvedTopTraits = useMemo(() => {
        if (Array.isArray(topTraits) && topTraits.length > 0) {
            return topTraits;
        }
        return computeTopTraitsFromScores(riasecScores, 3);
    }, [topTraits, riasecScores]);

    const hollandCode = useMemo(
        () => formatHollandCode(resolvedTopTraits.map((t) => t.trait)),
        [resolvedTopTraits]
    );

    // Extract unique institutions with official logo & count from matched programmes
    const institutionsWithMeta = useMemo(() => {
        const map = new Map();
        programmes.forEach((p) => {
            if (!p.institution) return;
            const existing = map.get(p.institution);
            if (existing) {
                existing.count += 1;
            } else {
                const meta = resolveInstitutionMeta(p.institution);
                map.set(p.institution, {
                    name: p.institution,
                    code: meta?.code || p.institution,
                    logo: meta?.logo || null,
                    count: 1,
                });
            }
        });
        return Array.from(map.values()).sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
    }, [programmes]);

    // Attach calculated chance + institution metadata to every programme
    const programmesWithChance = useMemo(() => {
        return programmes.map((p) => {
            const chance = calculateAdmissionChance(meritScore, p.merit, p.notes);
            const meta = resolveInstitutionMeta(p.institution);
            const notesLower = (p.notes || '').toLowerCase();
            return {
                ...p,
                displayTitle: formatCourseTitle(p.name),
                uniCode: meta?.code || 'IPTA',
                uniLogo: meta?.logo || null,
                isTVET: notesLower.includes('tvet'),
                isInterview: notesLower.includes('temuduga'),
                admissionChance: chance,
            };
        });
    }, [programmes, meritScore]);

    const comparedProgrammes = useMemo(
        () =>
            compareIds
                .map((id) => programmesWithChance.find((p) => p.id === id))
                .filter(Boolean),
        [compareIds, programmesWithChance]
    );

    const handleToggleCompare = (progId) => {
        setCompareIds((prev) => {
            if (prev.includes(progId)) return prev.filter((id) => id !== progId);
            if (prev.length >= 3) return prev;
            return [...prev, progId];
        });
    };

    // Statistics counts
    const stats = useMemo(() => {
        let tinggi = 0;
        let sederhana = 0;
        let sasaran = 0;
        let temuduga = 0;

        programmesWithChance.forEach((p) => {
            if (p.admissionChance.status === 'tinggi') tinggi++;
            else if (p.admissionChance.status === 'sederhana') sederhana++;
            else if (p.admissionChance.status === 'sasaran') sasaran++;
            else temuduga++;
        });

        return {
            total: programmesWithChance.length,
            tinggi,
            sederhana,
            sasaran,
            temuduga,
        };
    }, [programmesWithChance]);

    // Filter and Sort logic
    const filteredProgrammes = useMemo(() => {
        let list = programmesWithChance.filter((p) => {
            // Search query
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const matchName = p.name?.toLowerCase().includes(q);
                const matchCode = p.code?.toLowerCase().includes(q);
                const matchInst = p.institution?.toLowerCase().includes(q);
                if (!matchName && !matchCode && !matchInst) return false;
            }

            // Institution filter
            if (selectedInst !== 'all' && p.institution !== selectedInst) {
                return false;
            }

            // Level filter
            if (selectedLevel !== 'all' && p.level !== selectedLevel) {
                return false;
            }

            // Chance filter
            if (selectedChance !== 'all') {
                if (selectedChance === 'tinggi' && p.admissionChance.status !== 'tinggi') return false;
                if (selectedChance === 'sederhana' && p.admissionChance.status !== 'sederhana') return false;
                if (selectedChance === 'sasaran' && p.admissionChance.status !== 'sasaran') return false;
                if (selectedChance === 'temuduga' && !['temuduga', 'terbuka'].includes(p.admissionChance.status)) return false;
            }

            // RIASEC dimension / full match filter
            if (selectedRiasec !== 'all') {
                const progTypes = getProgrammeRiasecTypes(p);
                if (selectedRiasec === 'full_match') {
                    if (!p.riasec_match?.is_full_match) return false;
                } else if (!progTypes.includes(selectedRiasec)) {
                    return false;
                }
            }

            return true;
        });

        // Sorting
        list.sort((a, b) => {
            if (selectedSort === 'riasec_desc') {
                const scoreDiffRiasec = (b.riasec_match?.score ?? 0) - (a.riasec_match?.score ?? 0);
                if (scoreDiffRiasec !== 0) {
                    return scoreDiffRiasec;
                }
                if (a.admissionChance.priority !== b.admissionChance.priority) {
                    return a.admissionChance.priority - b.admissionChance.priority;
                }
                return (b.admissionChance.scoreDiff ?? -999) - (a.admissionChance.scoreDiff ?? -999);
            }
            if (selectedSort === 'chance_desc') {
                // Priority ascending (1 = tinggi, 2 = sederhana, etc.)
                if (a.admissionChance.priority !== b.admissionChance.priority) {
                    return a.admissionChance.priority - b.admissionChance.priority;
                }
                // Then by scoreDiff descending
                return (b.admissionChance.scoreDiff ?? -999) - (a.admissionChance.scoreDiff ?? -999);
            }
            if (selectedSort === 'merit_desc') {
                return (b.merit ?? 0) - (a.merit ?? 0);
            }
            if (selectedSort === 'merit_asc') {
                return (a.merit ?? 999) - (b.merit ?? 999);
            }
            if (selectedSort === 'name_asc') {
                return a.name.localeCompare(b.name);
            }
            return 0;
        });

        return list;
    }, [programmesWithChance, searchQuery, selectedInst, selectedLevel, selectedChance, selectedRiasec, selectedSort]);

    // Reset to page 1 whenever filters or sort order change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedInst, selectedLevel, selectedChance, selectedRiasec, selectedSort]);

    const totalPages = Math.max(1, Math.ceil(filteredProgrammes.length / PROGRAMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const pageStartIndex = (safePage - 1) * PROGRAMS_PER_PAGE;
    const paginatedProgrammes = useMemo(
        () => filteredProgrammes.slice(pageStartIndex, pageStartIndex + PROGRAMS_PER_PAGE),
        [filteredProgrammes, pageStartIndex]
    );
    const showingFrom = filteredProgrammes.length === 0 ? 0 : pageStartIndex + 1;
    const showingTo = Math.min(pageStartIndex + PROGRAMS_PER_PAGE, filteredProgrammes.length);

    const goToPage = (page) => {
        const clamped = Math.max(1, Math.min(totalPages, page));
        setCurrentPage(clamped);
        listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const hasActiveFilters =
        Boolean(searchQuery.trim()) ||
        selectedInst !== 'all' ||
        selectedLevel !== 'all' ||
        selectedChance !== 'all' ||
        selectedRiasec !== 'all';

    const resetAllFilters = () => {
        setSearchQuery('');
        setSelectedInst('all');
        setSelectedLevel('all');
        setSelectedChance('all');
        setSelectedRiasec('all');
    };

    return (
        <UserLayout activePage="riasec">
            <Head title="Keputusan Penilaian RIASEC & Padanan Program IPTA" />

            <div className="max-w-6xl mx-auto space-y-6 pb-16">
                {/* 1. EDITORIAL DARK INDIGO RESULT HERO */}
                <section
                    className="relative overflow-hidden rounded-[30px] p-6 sm:p-8 lg:p-10 text-white shadow-2xl border border-white/10"
                    style={{
                        background:
                            'radial-gradient(ellipse 65% 90% at 88% 12%, rgba(124, 58, 237, 0.44), transparent 56%), radial-gradient(ellipse 55% 75% at 8% 92%, rgba(168, 85, 247, 0.28), transparent 55%), linear-gradient(155deg, #120d2e 0%, #18133d 50%, #221a56 100%)',
                    }}
                >
                    {/* Subtle geometric grid backdrop */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)',
                            backgroundSize: '52px 52px',
                            maskImage:
                                'radial-gradient(ellipse 90% 90% at 50% 45%, #000 35%, transparent 100%)',
                            WebkitMaskImage:
                                'radial-gradient(ellipse 90% 90% at 50% 45%, #000 35%, transparent 100%)',
                        }}
                    />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
                        {/* Left: Glowing Dark Radar Chart Card */}
                        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-3xl bg-white/[0.06] border border-white/15 backdrop-blur-md p-5 sm:p-6 shadow-inner">
                            <div className="w-full flex items-center justify-between mb-2 px-1">
                                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-purple-200/80">
                                    Graf Radar RIASEC
                                </span>
                                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-amber-300 border border-white/15">
                                    Skala 0–{scoreMax}
                                </span>
                            </div>
                            <RiasecRadarChart
                                scores={riasecScores}
                                size={300}
                                maxVal={scoreMax}
                                dark
                            />
                        </div>

                        {/* Right: Dominant Trait Identity, Holland Code & Key Metrics */}
                        <div className="lg:col-span-7 space-y-5">
                            <div className="space-y-2.5">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] bg-white/10 text-amber-300 border border-white/15">
                                    <Award className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                        Profil Personaliti Dominan{imksResult ? ' • IMKS 2013' : ''}
                                    </span>
                                </span>

                                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-[1.06] text-white">
                                    <span className="block text-indigo-100/90 text-xl sm:text-2xl font-bold tracking-tight mb-1">
                                        Personaliti dominan anda ialah:
                                    </span>
                                    <span
                                        className="italic bg-gradient-to-r from-amber-300 via-amber-400 to-orange-300 bg-clip-text text-transparent pr-1"
                                    >
                                        {traitInfo.name || dominantTrait?.toUpperCase()}
                                    </span>
                                </h1>

                                {traitInfo.tagline && (
                                    <p className="text-sm sm:text-base font-bold text-purple-200 flex items-center gap-2">
                                        <span className="w-5 h-0.5 rounded-full bg-amber-400 inline-block" />
                                        <span>{traitInfo.tagline}</span>
                                    </p>
                                )}
                            </div>

                            {traitInfo.description && (
                                <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed bg-white/[0.06] border border-white/12 rounded-2xl p-4 backdrop-blur-sm">
                                    {traitInfo.description}
                                </p>
                            )}

                            {/* Top 3 Holland Code & Dimension Chips */}
                            {resolvedTopTraits.length > 0 && (
                                <div className="rounded-2xl bg-white/[0.07] border border-white/15 p-4 space-y-3 backdrop-blur-sm">
                                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                                        <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-purple-200 flex items-center gap-1.5">
                                            <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                            <span>
                                                Gabungan Top {resolvedTopTraits.length} Dimensi RIASEC
                                            </span>
                                        </span>

                                        {(imksResult?.holland_codes?.length > 0 ||
                                            imksResult?.holland_code_display ||
                                            hollandCode) && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {(Array.isArray(imksResult?.holland_codes) &&
                                                imksResult.holland_codes.length > 0
                                                    ? imksResult.holland_codes
                                                    : [imksResult?.holland_code_display || hollandCode]
                                                ).map((code, idx) => (
                                                    <span
                                                        key={code}
                                                        className={`font-mono text-xs sm:text-sm font-black tracking-[0.14em] px-3 py-1 rounded-xl border whitespace-nowrap ${
                                                            idx === 0
                                                                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                                                                : 'bg-white/12 text-amber-200 border-white/20'
                                                        }`}
                                                    >
                                                        {code}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {resolvedTopTraits.map((item) => {
                                            const meta = RIASEC_META[item.trait];
                                            return (
                                                <div
                                                    key={item.trait}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap ${
                                                        item.rank === 1
                                                            ? 'bg-white text-[#18133d] border-white shadow-sm'
                                                            : 'bg-white/10 text-white border-white/20'
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-2 h-2 rounded-full ${
                                                            meta?.dotClass || 'bg-amber-400'
                                                        }`}
                                                    />
                                                    <span>
                                                        #{item.rank} {meta?.labelMs || item.trait}
                                                    </span>
                                                    <span
                                                        className={`font-mono text-[10.5px] font-bold ${
                                                            item.rank === 1
                                                                ? 'text-indigo-700'
                                                                : 'text-amber-300'
                                                        }`}
                                                    >
                                                        {item.score}/{scoreMax}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Key Stat Tiles + Quick Actions */}
                            <div className="flex flex-wrap items-stretch justify-between gap-3 pt-1">
                                <div className="flex items-stretch gap-2.5 flex-wrap">
                                    <div className="px-4 py-2.5 rounded-2xl bg-white/[0.08] border border-white/15 min-w-[140px]">
                                        <span className="block font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-indigo-200/80">
                                            Merit SPM Anda
                                        </span>
                                        <span className="font-display text-xl font-black text-emerald-300 tabular-nums">
                                            {meritScore}%
                                        </span>
                                    </div>

                                    <div className="px-4 py-2.5 rounded-2xl bg-white/[0.08] border border-white/15 min-w-[140px]">
                                        <span className="block font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-indigo-200/80">
                                            Program Padanan
                                        </span>
                                        <span className="font-display text-xl font-black text-white tabular-nums">
                                            {programmes.length}{' '}
                                            <span className="text-xs font-semibold text-indigo-200">
                                                pilihan
                                            </span>
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <a
                                        href="#senarai-padanan"
                                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow-lg shadow-amber-400/20 transition cursor-pointer"
                                    >
                                        <span>Lihat Padanan</span>
                                        <ArrowDown className="w-3.5 h-3.5" />
                                    </a>
                                    <Link
                                        href="/riasec/quiz"
                                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white border border-white/20 text-xs font-bold transition"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        <span>Ulang Ujian</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* IMKS 2013 Cluster & Rounded/Exact Breakdown */}
                <ImksBreakdownCard imksResult={imksResult} />

                {/* 3. Analisis Peluang Kemasukan UPU */}
                <section className="bg-white rounded-[28px] p-5 sm:p-6 shadow-sm border border-slate-200/80 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center shrink-0">
                                <TrendingUp className="w-4 h-4" />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                <h3 className="font-display text-sm sm:text-base font-extrabold text-slate-900">
                                    Analisis Peluang Kemasukan UPU
                                </h3>
                                <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Merit {meritScore}%
                                </span>
                                <InfoTooltip
                                    title="Bagaimana Peluang Kemasukan Dianggarkan?"
                                    ariaLabel="Penjelasan peluang kemasukan"
                                >
                                    <p>
                                        Anggaran ini membandingkan <strong>Skor Merit SPM anda ({meritScore}%)</strong> dengan purata merit kemasukan UPU tahun-tahun lepas:
                                    </p>
                                    <p>
                                        • <strong>Peluang Tinggi:</strong> Merit anda sama atau melebihi purata lepas.<br />
                                        • <strong>Berdaya Saing:</strong> Merit anda menghampiri purata lepas (beza &le; 3.5%).<br />
                                        • <strong>Sasaran Tinggi:</strong> Jurang merit &gt; 3.5% (pilihan aspirasi).<br />
                                        • <strong>Temu Duga / Asas:</strong> Memerlukan temu duga atau ujian khas.
                                    </p>
                                </InfoTooltip>
                            </div>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">
                            Klik mana-mana kad untuk menapis senarai
                        </span>
                    </div>

                    {/* Segmented Distribution Ratio Bar */}
                    {stats.total > 0 && (
                        <div className="h-2.5 w-full rounded-full overflow-hidden bg-slate-100 flex gap-0.5 p-0.5">
                            {stats.tinggi > 0 && (
                                <div
                                    className="bg-emerald-500 rounded-full transition-all duration-500"
                                    style={{ width: `${(stats.tinggi / stats.total) * 100}%` }}
                                    title={`Peluang Tinggi: ${stats.tinggi}`}
                                />
                            )}
                            {stats.sederhana > 0 && (
                                <div
                                    className="bg-amber-400 rounded-full transition-all duration-500"
                                    style={{ width: `${(stats.sederhana / stats.total) * 100}%` }}
                                    title={`Berdaya Saing: ${stats.sederhana}`}
                                />
                            )}
                            {stats.sasaran > 0 && (
                                <div
                                    className="bg-sky-500 rounded-full transition-all duration-500"
                                    style={{ width: `${(stats.sasaran / stats.total) * 100}%` }}
                                    title={`Sasaran Tinggi: ${stats.sasaran}`}
                                />
                            )}
                            {stats.temuduga > 0 && (
                                <div
                                    className="bg-purple-500 rounded-full transition-all duration-500"
                                    style={{ width: `${(stats.temuduga / stats.total) * 100}%` }}
                                    title={`Temu Duga / Asas: ${stats.temuduga}`}
                                />
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {[
                            {
                                id: 'tinggi',
                                label: 'Peluang Tinggi',
                                sub: 'Melepasi purata lepas',
                                count: stats.tinggi,
                                dot: 'bg-emerald-500',
                                activeCard: 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/20',
                                idleCard: 'bg-slate-50/70 hover:bg-emerald-50/70 border-slate-200/80 hover:border-emerald-300 text-slate-900',
                                idleNum: 'text-emerald-700',
                                idlePill: 'bg-emerald-100 text-emerald-800',
                            },
                            {
                                id: 'sederhana',
                                label: 'Berdaya Saing',
                                sub: 'Hampir purata (≤ 3.5%)',
                                count: stats.sederhana,
                                dot: 'bg-amber-400',
                                activeCard: 'bg-amber-500 text-slate-950 border-amber-500 shadow-lg shadow-amber-500/20',
                                idleCard: 'bg-slate-50/70 hover:bg-amber-50/70 border-slate-200/80 hover:border-amber-300 text-slate-900',
                                idleNum: 'text-amber-700',
                                idlePill: 'bg-amber-100 text-amber-800',
                            },
                            {
                                id: 'sasaran',
                                label: 'Sasaran Tinggi',
                                sub: 'Beza > 3.5% (Aspirasi)',
                                count: stats.sasaran,
                                dot: 'bg-sky-500',
                                activeCard: 'bg-sky-600 text-white border-sky-600 shadow-lg shadow-sky-600/20',
                                idleCard: 'bg-slate-50/70 hover:bg-sky-50/70 border-slate-200/80 hover:border-sky-300 text-slate-900',
                                idleNum: 'text-sky-700',
                                idlePill: 'bg-sky-100 text-sky-800',
                            },
                            {
                                id: 'temuduga',
                                label: 'Temu Duga / Asas',
                                sub: 'Ujian Khas / Terbuka',
                                count: stats.temuduga,
                                dot: 'bg-purple-500',
                                activeCard: 'bg-purple-600 text-white border-purple-600 shadow-lg shadow-purple-600/20',
                                idleCard: 'bg-slate-50/70 hover:bg-purple-50/70 border-slate-200/80 hover:border-purple-300 text-slate-900',
                                idleNum: 'text-purple-700',
                                idlePill: 'bg-purple-100 text-purple-800',
                            },
                        ].map((item) => {
                            const active = selectedChance === item.id;
                            const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelectedChance(active ? 'all' : item.id)}
                                    className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between gap-2.5 cursor-pointer ${
                                        active ? item.activeCard : item.idleCard
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2 w-full">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                                            <span
                                                className={`w-2 h-2 rounded-full shrink-0 ${
                                                    active ? 'bg-current opacity-85' : item.dot
                                                }`}
                                            />
                                            <span>{item.label}</span>
                                        </span>
                                        <span
                                            className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                                                active ? 'bg-white/20 text-current' : item.idlePill
                                            }`}
                                        >
                                            {pct}%
                                        </span>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span
                                            className={`font-display text-2xl sm:text-3xl font-black tabular-nums leading-none ${
                                                active ? '' : item.idleNum
                                            }`}
                                        >
                                            {item.count}
                                        </span>
                                        <span className="text-[10.5px] opacity-75 font-medium text-right">
                                            {item.sub}
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* 4. Search, Institution & RIASEC Filter Console */}
                <section className="bg-white rounded-[28px] p-4 sm:p-6 shadow-sm border border-slate-200/80 space-y-4">
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                        {/* Search Bar */}
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Cari nama program, kod UPU (cth: UA4481001), atau universiti..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium bg-slate-50/70 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-400 transition"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                                    aria-label="Kosongkan carian"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Sleek Sort Dropdown */}
                        <div className="relative flex items-center shrink-0">
                            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" />
                            <select
                                value={selectedSort}
                                onChange={(e) => setSelectedSort(e.target.value)}
                                aria-label="Susun senarai program"
                                className="w-full md:w-64 pl-9 pr-8 py-2.5 text-xs font-bold bg-slate-50/70 border border-slate-200 rounded-2xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/35 cursor-pointer"
                            >
                                <option value="riasec_desc">Susun: Keserasian RIASEC + Peluang</option>
                                <option value="chance_desc">Susun: Peluang Kemasukan Terbaik</option>
                                <option value="merit_desc">Susun: Merit Tertinggi → Terendah</option>
                                <option value="merit_asc">Susun: Merit Terendah → Tertinggi</option>
                                <option value="name_asc">Susun: Nama Program (A–Z)</option>
                            </select>
                        </div>
                    </div>

                    {/* Matched Institution Chips (Thin Scrollbar + Expand Toggle) */}
                    {institutionsWithMeta.length > 0 && (
                        <div className="space-y-2.5 pt-3 border-t border-slate-100">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                                    Institusi Sepadan ({institutionsWithMeta.length})
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setExpandAllInstitutions((prev) => !prev)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:text-indigo-700 bg-slate-100 hover:bg-indigo-50 transition cursor-pointer"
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
                                        ? 'flex flex-wrap items-center gap-2'
                                        : 'dir-scroll-strip flex items-center gap-2 overflow-x-auto pb-2'
                                }
                            >
                                <button
                                    type="button"
                                    onClick={() => setSelectedInst('all')}
                                    className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                                        selectedInst === 'all'
                                            ? 'bg-[#18133d] text-amber-300 border-[#18133d] shadow-xs'
                                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    Semua ({institutionsWithMeta.length})
                                </button>

                                {institutionsWithMeta.map((inst) => {
                                    const active = selectedInst === inst.name;
                                    return (
                                        <button
                                            key={inst.name}
                                            type="button"
                                            title={inst.name}
                                            onClick={() => setSelectedInst(active ? 'all' : inst.name)}
                                            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                                                active
                                                    ? 'bg-[#18133d] text-white border-[#18133d] shadow-xs'
                                                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                                            }`}
                                        >
                                            {inst.logo && (
                                                <img
                                                    src={inst.logo}
                                                    alt={inst.code}
                                                    className="w-4 h-4 rounded-sm bg-white object-contain p-0.5 shrink-0"
                                                />
                                            )}
                                            <span className="whitespace-nowrap">{inst.code}</span>
                                            <span
                                                className={`px-1.5 py-0.5 rounded-md text-[10px] leading-none tabular-nums ${
                                                    active ? 'bg-white/20 text-amber-300' : 'bg-slate-100 text-slate-500'
                                                }`}
                                            >
                                                {inst.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Level + Padanan Penuh + Colour-Coded RIASEC Spectrum */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {[
                                { id: 'all', label: 'Semua' },
                                { id: 'Diploma', label: 'Diploma' },
                                { id: 'Foundation', label: 'Asasi' },
                                { id: 'Certificate', label: 'Sijil' },
                            ].map((lvl) => {
                                const active = selectedLevel === lvl.id;
                                return (
                                    <button
                                        key={lvl.id}
                                        type="button"
                                        onClick={() => setSelectedLevel(active && lvl.id !== 'all' ? 'all' : lvl.id)}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                                            active
                                                ? 'bg-[#18133d] text-white border-[#18133d] shadow-xs'
                                                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                                        }`}
                                    >
                                        {lvl.label}
                                    </button>
                                );
                            })}

                            <span className="hidden sm:inline-block h-4 w-px bg-slate-200 mx-1" />

                            <button
                                type="button"
                                onClick={() => setSelectedRiasec(selectedRiasec === 'full_match' ? 'all' : 'full_match')}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                                    selectedRiasec === 'full_match'
                                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-indigo-600 shadow-xs'
                                        : 'bg-violet-50 text-violet-800 border-violet-200 hover:border-violet-400'
                                }`}
                            >
                                <Sparkles className="w-3 h-3" />
                                <span>Padanan Penuh</span>
                            </button>

                            {RIASEC_ORDER.map((trait) => {
                                const meta = RIASEC_META[trait];
                                const chipTheme = RIASEC_CHIP_THEME[trait] || RIASEC_CHIP_THEME.Conventional;
                                const active = selectedRiasec === trait;
                                return (
                                    <button
                                        key={trait}
                                        type="button"
                                        onClick={() => setSelectedRiasec(active ? 'all' : trait)}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                                            active ? chipTheme.active : chipTheme.idle
                                        }`}
                                    >
                                        <span className="font-black">{meta.code}</span>
                                        <span className="hidden sm:inline">{meta.labelMs}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetAllFilters}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-extrabold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 transition cursor-pointer"
                            >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reset</span>
                            </button>
                        )}
                    </div>
                </section>

                {/* 5. Matched Programmes Section (Paginated: Page 1, Page 2, ...) */}
                <section id="senarai-padanan" ref={listTopRef} className="space-y-4 scroll-mt-20">
                    {/* Clean Section Header */}
                    <div className="bg-white rounded-[24px] px-5 py-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                                Program Pengajian IPTA yang Bersesuaian
                            </h2>
                            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 tabular-nums">
                                {filteredProgrammes.length} program
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Link
                                href="/directory"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 border border-slate-200 text-xs font-extrabold transition"
                            >
                                <span>Semua IPTA</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                            <button
                                type="button"
                                onClick={() => setShortlistOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18133d] hover:bg-indigo-900 text-amber-300 text-xs font-extrabold shadow-sm transition cursor-pointer"
                            >
                                <BookmarkCheck className="w-4 h-4" />
                                <span>Pilihan UPU ({shortlist.length}/{maxChoices})</span>
                            </button>
                        </div>
                    </div>

                    {paginatedProgrammes.length > 0 ? (
                        <>
                            <div className="space-y-3">
                                {paginatedProgrammes.map((prog) => {
                                    const chance = prog.admissionChance;
                                    const uniMeta = resolveInstitutionMeta(prog.institution);
                                    const saved = isSaved(prog.id);
                                    const isCompared = compareIds.includes(prog.id);
                                    const statusBar = CHANCE_BAR_COLOR[chance.status] || 'bg-indigo-500';

                                    return (
                                        <article
                                            key={prog.id}
                                            className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative overflow-hidden shadow-xs hover:shadow-md transition-all ${
                                                isCompared
                                                    ? 'border-indigo-500 ring-2 ring-indigo-200'
                                                    : 'border-slate-200/85 hover:border-indigo-300'
                                            }`}
                                        >
                                            {/* Subtle left status accent bar */}
                                            <span
                                                aria-hidden="true"
                                                className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${statusBar}`}
                                            />

                                            <div className="flex items-start gap-3.5 flex-1 min-w-0 pl-2">
                                                {/* Official Institution Crest */}
                                                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shadow-2xs shrink-0 mt-0.5">
                                                    {uniMeta?.logo ? (
                                                        <img
                                                            src={uniMeta.logo}
                                                            alt={uniMeta.code}
                                                            loading="lazy"
                                                            className="max-w-full max-h-full object-contain"
                                                        />
                                                    ) : (
                                                        <School className="w-6 h-6 text-indigo-600" />
                                                    )}
                                                </div>

                                                <div className="space-y-1.5 flex-1 min-w-0">
                                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                                        {prog.code && (
                                                            <span className="font-mono font-black bg-[#18133d] text-amber-300 px-2 py-0.5 rounded-md">
                                                                {prog.code}
                                                            </span>
                                                        )}
                                                        <span className="font-extrabold text-indigo-900">
                                                            {uniMeta?.code || prog.institution}
                                                        </span>
                                                        <span className="text-slate-300">•</span>
                                                        <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                                                            {prog.level}
                                                        </span>
                                                        {prog.notes && prog.notes !== '-' && (
                                                            <span className="font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">
                                                                {prog.notes}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3 className="font-display text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug">
                                                        {formatCourseTitle(prog.name)}
                                                    </h3>

                                                    <p className="text-[11.5px] font-medium text-slate-500">
                                                        {prog.institution}
                                                    </p>

                                                    {/* RIASEC 2-3 Dimensions Badges */}
                                                    <div className="pt-0.5">
                                                        <RiasecBadges programme={prog} showMatchScore />
                                                    </div>

                                                    {/* Merit Comparison & Chance Banner */}
                                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${chance.badgeClass}`}
                                                        >
                                                            <span
                                                                className={`w-1.5 h-1.5 rounded-full ${chance.indicatorClass}`}
                                                            />
                                                            <span>{chance.shortLabel}</span>
                                                            {chance.diffFormatted && (
                                                                <span className="font-mono opacity-90">
                                                                    ({chance.diffFormatted})
                                                                </span>
                                                            )}
                                                        </span>

                                                        {prog.merit ? (
                                                            <span className="text-[11px] text-slate-500 font-medium tabular-nums">
                                                                Cut-off UPU:{' '}
                                                                <strong className="text-slate-800">
                                                                    {prog.merit}%
                                                                </strong>{' '}
                                                                <span className="text-slate-300">|</span> Merit Anda:{' '}
                                                                <strong className="text-emerald-700">
                                                                    {meritScore}%
                                                                </strong>
                                                            </span>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400 italic">
                                                                Kemasukan berasaskan temu duga / penilaian khas
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center justify-end gap-2 lg:self-center shrink-0 pl-2 lg:pl-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleCompare(prog.id)}
                                                    title={
                                                        isCompared
                                                            ? 'Keluarkan dari perbandingan'
                                                            : 'Banding sebelah-menyebelah (maks 3)'
                                                    }
                                                    className={`p-2.5 rounded-xl border transition cursor-pointer ${
                                                        isCompared
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                            : 'bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-700 border-slate-200'
                                                    }`}
                                                >
                                                    <Scale className="w-4 h-4" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => toggleItem(prog)}
                                                    title={
                                                        saved
                                                            ? 'Disimpan dalam Pilihan UPU'
                                                            : 'Simpan ke Pilihan UPU'
                                                    }
                                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                                        saved
                                                            ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs'
                                                            : 'bg-slate-50 hover:bg-amber-50 text-slate-700 border-slate-200 hover:border-amber-300'
                                                    }`}
                                                >
                                                    {saved ? (
                                                        <>
                                                            <BookmarkCheck className="w-4 h-4" />
                                                            <span>Disimpan</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Bookmark className="w-4 h-4" />
                                                            <span>Simpan UPU</span>
                                                        </>
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedProgramme(prog)}
                                                    className="px-4 py-2.5 bg-[#18133d] hover:bg-indigo-900 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-xs transition cursor-pointer"
                                                >
                                                    Butiran
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            {/* Pagination Controls (Page 1, Page 2, ...) */}
                            {totalPages > 1 && (
                                <nav
                                    aria-label="Navigasi halaman program padanan"
                                    className="bg-white rounded-2xl px-4 py-3.5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3"
                                >
                                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                                        Halaman <strong className="text-slate-900">{safePage}</strong> daripada{' '}
                                        <strong className="text-slate-900">{totalPages}</strong>{' '}
                                        <span className="text-slate-300 mx-1">•</span>
                                        {showingFrom}–{showingTo} daripada {filteredProgrammes.length} program
                                    </span>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => goToPage(safePage - 1)}
                                            disabled={safePage === 1}
                                            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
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
                                                            <span className="px-1 text-xs text-slate-400 font-bold">
                                                                &hellip;
                                                            </span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => goToPage(page)}
                                                            aria-current={safePage === page ? 'page' : undefined}
                                                            className={`min-w-[36px] h-9 px-2.5 rounded-xl text-xs font-extrabold tabular-nums transition cursor-pointer ${
                                                                safePage === page
                                                                    ? 'bg-[#18133d] text-amber-300 shadow-sm'
                                                                    : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60'
                                                            }`}
                                                        >
                                                            {page}
                                                        </button>
                                                    </React.Fragment>
                                                );
                                            })}

                                        <button
                                            type="button"
                                            onClick={() => goToPage(safePage + 1)}
                                            disabled={safePage === totalPages}
                                            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
                                            aria-label="Halaman seterusnya"
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </nav>
                            )}
                        </>
                    ) : (
                        <div className="bg-white rounded-[26px] p-12 text-center border border-slate-200/80 shadow-xs space-y-2.5">
                            <Info className="w-10 h-10 text-slate-300 mx-auto" />
                            <p className="font-display text-base font-extrabold text-slate-800">
                                Tiada program padanan ditemui untuk penapis ini
                            </p>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                                Cuba kurangkan syarat penapis, pilih institusi lain, atau gunakan kata kunci yang berbeza.
                            </p>
                            <button
                                type="button"
                                onClick={resetAllFilters}
                                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#18133d] hover:bg-indigo-900 text-white rounded-xl text-xs font-extrabold shadow-xs transition cursor-pointer"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Tunjukkan Semua Program Padanan</span>
                            </button>
                        </div>
                    )}
                </section>
            </div>

            {/* Programme Details Modal — Cohesive Royal Indigo Header + Crisp Body */}
            <ModalPortal
                open={Boolean(selectedProgramme)}
                onClose={() => setSelectedProgramme(null)}
                ariaLabel={selectedProgramme ? `Butiran Program ${selectedProgramme.name}` : 'Butiran Program'}
            >
                {selectedProgramme && (
                    <div className="bg-white rounded-[28px] shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200/90 max-h-[90vh] flex flex-col animate-scale-up my-auto">
                        {/* Royal Indigo Header */}
                        <div
                            className="relative p-6 sm:p-7 text-white shrink-0"
                            style={{
                                background:
                                    'radial-gradient(circle at 12% 20%, rgba(124, 58, 237, 0.45), transparent 52%), radial-gradient(circle at 90% 80%, rgba(168, 85, 247, 0.3), transparent 50%), #18133d',
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => setSelectedProgramme(null)}
                                className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                                aria-label="Tutup butiran program"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="flex items-start gap-4 pr-10">
                                <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg shrink-0">
                                    {resolveInstitutionMeta(selectedProgramme.institution)?.logo ? (
                                        <img
                                            src={resolveInstitutionMeta(selectedProgramme.institution).logo}
                                            alt={selectedProgramme.institution}
                                            className="max-w-full max-h-full object-contain"
                                        />
                                    ) : (
                                        <School className="w-7 h-7 text-indigo-700" />
                                    )}
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {selectedProgramme.code && (
                                            <span className="font-mono text-[11px] font-black px-2 py-0.5 rounded-md bg-amber-400 text-slate-950">
                                                {selectedProgramme.code}
                                            </span>
                                        )}
                                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/12 text-purple-100 border border-white/15">
                                            {selectedProgramme.level}
                                        </span>
                                    </div>
                                    <h2 className="font-display text-lg sm:text-xl font-extrabold leading-snug text-white">
                                        {formatCourseTitle(selectedProgramme.name)}
                                    </h2>
                                    <p className="text-xs font-semibold text-indigo-200/90">
                                        {selectedProgramme.institution}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Crisp Scrollable Body */}
                        <div className="p-6 sm:p-7 overflow-y-auto space-y-5">
                            {/* RIASEC Compatibility Breakdown */}
                            <div className="space-y-2">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                    <Compass className="w-3.5 h-3.5 text-indigo-600" />
                                    Padanan Dimensi RIASEC Program
                                </span>
                                <RiasecBadges programme={selectedProgramme} showMatchScore />
                            </div>

                            {/* Admission Chance Breakdown Box */}
                            {selectedProgramme.admissionChance && (
                                <div className="glossy-merit-well rounded-2xl p-4 border border-slate-200/80 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                                            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                                            Analisis Kelayakan Merit UPU
                                        </span>
                                        <span
                                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${selectedProgramme.admissionChance.badgeClass}`}
                                        >
                                            {selectedProgramme.admissionChance.label}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-600 leading-relaxed">
                                        {selectedProgramme.admissionChance.description}
                                    </p>
                                    {selectedProgramme.merit && (
                                        <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                                            <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                                                <span className="text-slate-400 block text-[10px] font-bold uppercase">
                                                    Markah Merit SPM Anda
                                                </span>
                                                <strong className="font-display text-lg text-emerald-700 tabular-nums">
                                                    {meritScore}%
                                                </strong>
                                            </div>
                                            <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                                                <span className="text-slate-400 block text-[10px] font-bold uppercase">
                                                    Purata Cut-Off UPU
                                                </span>
                                                <strong className="font-display text-lg text-slate-900 tabular-nums">
                                                    {selectedProgramme.merit}%
                                                </strong>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Entry Requirements */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>Syarat Kemasukan (SPM)</span>
                                </div>

                                <div className="text-xs text-slate-700 leading-relaxed font-medium whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                                    {selectedProgramme.entry_requirement ||
                                        'Lulus SPM dengan minimum 3 kepujian termasuk subjek yang berkaitan.'}
                                </div>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => toggleItem(selectedProgramme)}
                                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                        isSaved(selectedProgramme.id)
                                            ? 'bg-amber-400 text-slate-950 border-amber-400'
                                            : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200'
                                    }`}
                                >
                                    {isSaved(selectedProgramme.id) ? (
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
                                <button
                                    type="button"
                                    onClick={() => setSelectedProgramme(null)}
                                    className="px-5 py-2.5 bg-[#18133d] hover:bg-indigo-900 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-sm transition cursor-pointer"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </ModalPortal>
            {/* Floating Glossy Comparison Dock */}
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
                                        setCompareIds((prev) => prev.filter((id) => id !== cp.id))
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
                            onClick={() => setCompareIds([])}
                            className="text-[11px] font-bold text-slate-300 hover:text-white px-2 py-1 cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={() => setCompareModalOpen(true)}
                            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow transition cursor-pointer"
                        >
                            Bandingkan Sekarang
                        </button>
                    </div>
                </div>
            )}

            <ProgrammeCompareModal
                open={compareModalOpen}
                onClose={() => setCompareModalOpen(false)}
                programmes={comparedProgrammes}
                onRemoveProgramme={(id) => {
                    setCompareIds((prev) => {
                        const next = prev.filter((x) => x !== id);
                        if (next.length === 0) setCompareModalOpen(false);
                        return next;
                    });
                }}
                onClearAll={() => {
                    setCompareIds([]);
                    setCompareModalOpen(false);
                }}
                effectiveMeritScore={meritScore}
                hasRiasecProfile={resolvedTopTraits.length > 0}
                isSavedFn={isSaved}
                onToggleSave={(prog) => toggleItem(prog)}
            />

            <UpuShortlistDrawer
                open={shortlistOpen}
                onClose={() => setShortlistOpen(false)}
                shortlist={shortlist}
                maxChoices={maxChoices}
                onMoveItem={moveItem}
                onRemoveItem={removeItem}
                onClearAll={clearAll}
                formatSlipText={formatSlipText}
                effectiveMeritScore={meritScore}
            />
        </UserLayout>
    );
}
