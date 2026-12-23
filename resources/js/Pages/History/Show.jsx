import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import RiasecRadarChart from '@/Components/RiasecRadarChart';
import RiasecBadges from '@/Components/RiasecBadges';
import ImksBreakdownCard from '@/Components/ImksBreakdownCard';
import ModalPortal from '@/Components/ModalPortal';
import { calculateAdmissionChance } from '@/Utils/admissionChance';
import { resolveInstitutionMeta, formatCourseTitle } from '@/Utils/institutions';
import { RIASEC_META, computeTopTraitsFromScores, formatHollandCode } from '@/Utils/riasec';
import {
    ArrowLeft,
    Calendar,
    School,
    Award,
    FileText,
    X,
    ArrowDown,
    ArrowUpDown,
    Search,
    Sparkles,
    Compass,
    GraduationCap,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    Info,
} from 'lucide-react';

const PROGRAMS_PER_PAGE = 10;

const CHANCE_BAR_COLOR = {
    tinggi: 'bg-emerald-500',
    sederhana: 'bg-amber-400',
    sasaran: 'bg-sky-500',
    temuduga: 'bg-purple-500',
    terbuka: 'bg-purple-500',
};

function getGradeBadgeClass(grade = '') {
    const g = String(grade).toUpperCase();
    if (['A+', 'A', 'A-'].includes(g)) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (['B+', 'B'].includes(g)) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (['C+', 'C'].includes(g)) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (['D', 'E'].includes(g)) return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
}

export default function Show({
    sessionId,
    dateGenerated,
    meritScore = 0,
    dominantTrait,
    topTraits = [],
    traitInfo = {},
    riasecScores = {},
    imksResult = null,
    spmResults = [],
    programmes = [],
}) {
    const scoreMax = imksResult ? 10 : 5;
    const [selectedProgramme, setSelectedProgramme] = useState(null);
    const programmeSectionRef = useRef(null);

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

    const hollandChips = useMemo(() => {
        if (Array.isArray(imksResult?.holland_codes) && imksResult.holland_codes.length > 0) {
            return imksResult.holland_codes;
        }
        const fallback = imksResult?.holland_code_display || hollandCode;
        return fallback ? [fallback] : [];
    }, [imksResult, hollandCode]);

    // Search, Filter & Pagination states
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedInst, setSelectedInst] = useState('all');
    const [selectedLevel, setSelectedLevel] = useState('all');
    const [selectedChance, setSelectedChance] = useState('all');
    const [selectedSort, setSelectedSort] = useState('chance_desc');
    const [currentPage, setCurrentPage] = useState(1);

    const scrollToProgrammes = () => {
        programmeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const institutions = useMemo(() => {
        const set = new Set();
        programmes.forEach((p) => {
            if (p.institution) set.add(p.institution);
        });
        return Array.from(set).sort();
    }, [programmes]);

    const programmesWithChance = useMemo(() => {
        return programmes.map((p) => ({
            ...p,
            admissionChance: calculateAdmissionChance(meritScore, p.merit, p.notes),
        }));
    }, [programmes, meritScore]);

    const filteredProgrammes = useMemo(() => {
        let list = programmesWithChance.filter((p) => {
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const matchName = p.name?.toLowerCase().includes(q);
                const matchCode = p.code?.toLowerCase().includes(q);
                const matchInst = p.institution?.toLowerCase().includes(q);
                if (!matchName && !matchCode && !matchInst) return false;
            }
            if (selectedInst !== 'all' && p.institution !== selectedInst) return false;
            if (selectedLevel !== 'all' && p.level !== selectedLevel) return false;
            if (selectedChance !== 'all') {
                if (selectedChance === 'tinggi' && p.admissionChance.status !== 'tinggi') return false;
                if (selectedChance === 'sederhana' && p.admissionChance.status !== 'sederhana') return false;
                if (selectedChance === 'sasaran' && p.admissionChance.status !== 'sasaran') return false;
                if (selectedChance === 'temuduga' && !['temuduga', 'terbuka'].includes(p.admissionChance.status)) return false;
            }
            return true;
        });

        list.sort((a, b) => {
            if (selectedSort === 'chance_desc') {
                if (a.admissionChance.priority !== b.admissionChance.priority) {
                    return a.admissionChance.priority - b.admissionChance.priority;
                }
                return (b.admissionChance.scoreDiff ?? -999) - (a.admissionChance.scoreDiff ?? -999);
            }
            if (selectedSort === 'merit_desc') return (b.merit ?? 0) - (a.merit ?? 0);
            if (selectedSort === 'merit_asc') return (a.merit ?? 999) - (b.merit ?? 999);
            if (selectedSort === 'name_asc') return a.name.localeCompare(b.name);
            return 0;
        });

        return list;
    }, [programmesWithChance, searchQuery, selectedInst, selectedLevel, selectedChance, selectedSort]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedInst, selectedLevel, selectedChance, selectedSort]);

    const totalPages = Math.max(1, Math.ceil(filteredProgrammes.length / PROGRAMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const pageStart = (safePage - 1) * PROGRAMS_PER_PAGE;
    const paginatedProgrammes = useMemo(
        () => filteredProgrammes.slice(pageStart, pageStart + PROGRAMS_PER_PAGE),
        [filteredProgrammes, pageStart]
    );

    const goToPage = (page) => {
        setCurrentPage(Math.max(1, Math.min(totalPages, page)));
        programmeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const hasActiveFilters =
        Boolean(searchQuery.trim()) ||
        selectedInst !== 'all' ||
        selectedLevel !== 'all' ||
        selectedChance !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedInst('all');
        setSelectedLevel('all');
        setSelectedChance('all');
    };

    return (
        <UserLayout activePage="history">
            <Head title="Butiran Sejarah Penilaian - UniWise" />

            <div className="max-w-6xl mx-auto space-y-6 pb-16">
                {/* Top Navigation & Session Timestamp */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/history"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-indigo-50 text-indigo-800 border border-slate-200 hover:border-indigo-300 text-xs font-extrabold shadow-2xs transition"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Kembali ke Senarai Sejarah</span>
                    </Link>

                    <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-2xs">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Sesi: {dateGenerated}</span>
                    </div>
                </div>

                {/* Balanced 2-Column Split: SPM Results (Left) & Dark Indigo RIASEC Card (Right) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Left Column: Ringkasan Keputusan SPM */}
                    <section className="lg:col-span-5 bg-white rounded-[28px] shadow-sm border border-slate-200/85 overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70">
                            <div className="flex items-center gap-2.5">
                                <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/70 flex items-center justify-center shrink-0">
                                    <GraduationCap className="w-4 h-4" />
                                </span>
                                <h2 className="font-display text-sm font-extrabold text-slate-900 tracking-tight">
                                    Ringkasan Keputusan SPM
                                </h2>
                            </div>
                            <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-500 border border-slate-200">
                                {spmResults.length} subjek
                            </span>
                        </div>

                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                            {spmResults && spmResults.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {spmResults.map((s, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px]"
                                        >
                                            <span className="font-semibold text-slate-700 truncate">
                                                {s.subject}
                                            </span>
                                            <span
                                                className={`font-mono font-black px-2.5 py-0.5 rounded-lg border text-xs min-w-[42px] text-center shrink-0 ${getGradeBadgeClass(
                                                    s.grade
                                                )}`}
                                            >
                                                {s.grade}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-8 text-center text-xs text-slate-400">
                                    Tiada rekod subjek SPM disimpan.
                                </div>
                            )}

                            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                                <div>
                                    <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Skor Merit Dikira
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                        Berdasarkan subjek terbaik
                                    </span>
                                </div>
                                <span className="font-display text-2xl font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-1.5 rounded-2xl tabular-nums">
                                    {meritScore}%
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Right Column: Glowing Dark Royal Indigo RIASEC Profile */}
                    <section
                        className="lg:col-span-7 relative overflow-hidden rounded-[28px] p-6 sm:p-7 text-white shadow-xl border border-white/10 flex flex-col justify-between gap-5"
                        style={{
                            background:
                                'radial-gradient(ellipse 70% 85% at 88% 12%, rgba(124, 58, 237, 0.44), transparent 56%), radial-gradient(ellipse 55% 75% at 8% 92%, rgba(168, 85, 247, 0.28), transparent 55%), linear-gradient(155deg, #120d2e 0%, #18133d 50%, #221a56 100%)',
                        }}
                    >
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none"
                            style={{
                                backgroundImage:
                                    'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
                                backgroundSize: '48px 48px',
                            }}
                        />

                        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
                            {/* Glowing Radar */}
                            <div className="rounded-3xl bg-white/[0.06] border border-white/14 backdrop-blur-sm p-4 flex flex-col items-center shrink-0">
                                <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-purple-200/80 mb-1">
                                    Graf Dimensi RIASEC
                                </span>
                                <RiasecRadarChart
                                    scores={riasecScores}
                                    size={240}
                                    maxVal={scoreMax}
                                    dark
                                />
                            </div>

                            {/* Dominant Trait Summary */}
                            <div className="space-y-3 text-center sm:text-left flex-1 min-w-0">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-[0.16em] bg-white/10 text-amber-300 border border-white/15">
                                    <Award className="w-3.5 h-3.5" />
                                    <span>Personaliti Dominan</span>
                                </span>

                                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight italic bg-gradient-to-r from-amber-300 via-amber-400 to-orange-300 bg-clip-text text-transparent pr-1 leading-tight">
                                    {traitInfo.name || dominantTrait}
                                </h2>

                                <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
                                    {traitInfo.description}
                                </p>

                                {hollandChips.length > 0 && (
                                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-purple-200/80 mr-1">
                                            Kod:
                                        </span>
                                        {hollandChips.map((code, idx) => (
                                            <span
                                                key={code}
                                                className={`font-mono text-xs font-black tracking-[0.14em] px-2.5 py-1 rounded-xl border whitespace-nowrap ${
                                                    idx === 0
                                                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                                                        : 'bg-white/12 text-amber-200 border-white/20'
                                                }`}
                                            >
                                                {code}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Top 3 Chips + Quick Scroll CTA */}
                        <div className="relative z-10 pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                {resolvedTopTraits.map((item) => {
                                    const meta = RIASEC_META[item.trait];
                                    return (
                                        <span
                                            key={item.trait}
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border whitespace-nowrap ${
                                                item.rank === 1
                                                    ? 'bg-white text-[#18133d] border-white'
                                                    : 'bg-white/10 text-white border-white/20'
                                            }`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                    meta?.dotClass || 'bg-amber-400'
                                                }`}
                                            />
                                            <span>
                                                #{item.rank} {meta?.labelMs || item.trait}
                                            </span>
                                            <span
                                                className={`font-mono text-[10px] font-bold ${
                                                    item.rank === 1 ? 'text-indigo-700' : 'text-amber-300'
                                                }`}
                                            >
                                                {item.score}/{scoreMax}
                                            </span>
                                        </span>
                                    );
                                })}
                            </div>

                            <button
                                type="button"
                                onClick={scrollToProgrammes}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow-md transition cursor-pointer shrink-0"
                            >
                                <span>Lihat {programmes.length} Program</span>
                                <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </section>
                </div>

                {/* IMKS 2013 Cluster & Breakdown Card */}
                <ImksBreakdownCard imksResult={imksResult} />

                {/* Matched Programmes Section (Paginated) */}
                <section ref={programmeSectionRef} className="space-y-4 scroll-mt-20">
                    {/* Clean Header Card */}
                    <div className="bg-white rounded-[24px] px-5 py-4 border border-slate-200/85 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                                Program yang Dipadankan
                            </h2>
                            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 tabular-nums">
                                {filteredProgrammes.length} pilihan
                            </span>
                        </div>
                        <span className="text-xs text-slate-500">
                            Berdasarkan merit <strong className="text-emerald-700">{meritScore}%</strong> &amp; personaliti <strong className="text-indigo-700">{dominantTrait}</strong>
                        </span>
                    </div>

                    {/* Clean Search & Filter Bar */}
                    <div className="bg-white rounded-[24px] p-4 border border-slate-200/85 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Cari nama program, kod UPU, atau universiti..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-8 py-2.5 text-xs sm:text-sm font-medium bg-slate-50/70 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-400 transition"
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

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={selectedInst}
                                onChange={(e) => setSelectedInst(e.target.value)}
                                aria-label="Tapis mengikut institusi"
                                className="text-xs font-bold bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 max-w-[200px] truncate cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/35"
                            >
                                <option value="all">Semua IPTA ({institutions.length})</option>
                                {institutions.map((inst, idx) => (
                                    <option key={idx} value={inst}>
                                        {inst}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedLevel}
                                onChange={(e) => setSelectedLevel(e.target.value)}
                                aria-label="Tapis mengikut tahap"
                                className="text-xs font-bold bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/35"
                            >
                                <option value="all">Semua Tahap</option>
                                <option value="Diploma">Diploma</option>
                                <option value="Foundation">Asasi</option>
                                <option value="Certificate">Sijil</option>
                            </select>

                            <select
                                value={selectedChance}
                                onChange={(e) => setSelectedChance(e.target.value)}
                                aria-label="Tapis mengikut peluang"
                                className="text-xs font-bold bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/35"
                            >
                                <option value="all">Semua Peluang</option>
                                <option value="tinggi">Peluang Tinggi</option>
                                <option value="sederhana">Berdaya Saing</option>
                                <option value="sasaran">Sasaran Tinggi</option>
                                <option value="temuduga">Temu Duga / Asas</option>
                            </select>

                            <div className="relative flex items-center">
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                                <select
                                    value={selectedSort}
                                    onChange={(e) => setSelectedSort(e.target.value)}
                                    aria-label="Susun senarai program"
                                    className="pl-8 pr-3 py-2.5 text-xs font-bold bg-slate-50/70 border border-slate-200 rounded-xl text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/35"
                                >
                                    <option value="chance_desc">Peluang Terbaik</option>
                                    <option value="merit_desc">Merit Tertinggi</option>
                                    <option value="merit_asc">Merit Terendah</option>
                                    <option value="name_asc">Nama A–Z</option>
                                </select>
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-extrabold transition cursor-pointer"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>Reset</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Programme Cards List */}
                    {paginatedProgrammes.length > 0 ? (
                        <>
                            <div className="space-y-3">
                                {paginatedProgrammes.map((prog) => {
                                    const chance = prog.admissionChance;
                                    const uniMeta = resolveInstitutionMeta(prog.institution);
                                    const statusBar = CHANCE_BAR_COLOR[chance.status] || 'bg-indigo-500';

                                    return (
                                        <article
                                            key={prog.id}
                                            className="bg-white rounded-2xl border border-slate-200/85 hover:border-indigo-300 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden shadow-xs hover:shadow-md transition-all"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${statusBar}`}
                                            />

                                            <div className="flex items-start gap-3.5 flex-1 min-w-0 pl-2">
                                                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                                                    {uniMeta?.logo ? (
                                                        <img
                                                            src={uniMeta.logo}
                                                            alt={uniMeta.code}
                                                            loading="lazy"
                                                            className="max-w-full max-h-full object-contain"
                                                        />
                                                    ) : (
                                                        <School className="w-5 h-5 text-indigo-600" />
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

                                                    <div className="pt-0.5">
                                                        <RiasecBadges programme={prog} showMatchScore />
                                                    </div>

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
                                                        {prog.merit && (
                                                            <span className="text-[11px] text-slate-500 tabular-nums">
                                                                Cut-off UPU: <strong className="text-slate-800">{prog.merit}%</strong>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setSelectedProgramme(prog)}
                                                className="px-5 py-2.5 bg-[#18133d] hover:bg-indigo-900 text-amber-300 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-xs transition shrink-0 cursor-pointer self-end md:self-center"
                                            >
                                                Butiran
                                            </button>
                                        </article>
                                    );
                                })}
                            </div>

                            {/* Pagination Bar */}
                            {totalPages > 1 && (
                                <nav
                                    aria-label="Navigasi halaman program padanan"
                                    className="bg-white rounded-2xl px-4 py-3.5 border border-slate-200/85 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3"
                                >
                                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                                        Halaman <strong className="text-slate-900">{safePage}</strong> daripada{' '}
                                        <strong className="text-slate-900">{totalPages}</strong>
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
                                            .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                                            .map((p, idx, arr) => {
                                                const prev = arr[idx - 1];
                                                return (
                                                    <React.Fragment key={p}>
                                                        {prev && p - prev > 1 && (
                                                            <span className="px-1 text-xs text-slate-400 font-bold">
                                                                &hellip;
                                                            </span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => goToPage(p)}
                                                            aria-current={safePage === p ? 'page' : undefined}
                                                            className={`min-w-[36px] h-9 px-2.5 rounded-xl text-xs font-extrabold tabular-nums transition cursor-pointer ${
                                                                safePage === p
                                                                    ? 'bg-[#18133d] text-amber-300 shadow-sm'
                                                                    : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60'
                                                            }`}
                                                        >
                                                            {p}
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
                        <div className="bg-white rounded-[26px] p-12 text-center border border-slate-200/85 shadow-xs space-y-2.5">
                            <Info className="w-10 h-10 text-slate-300 mx-auto" />
                            <p className="font-display text-base font-extrabold text-slate-800">
                                Tiada program padanan ditemui
                            </p>
                            <p className="text-xs text-slate-500">
                                Cuba ubah kata kunci atau kosongkan penapis aktif.
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18133d] text-white text-xs font-extrabold cursor-pointer"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>Reset Penapis</span>
                                </button>
                            )}
                        </div>
                    )}
                </section>
            </div>

            {/* Cohesive Royal Indigo Programme Details Modal */}
            <ModalPortal
                open={Boolean(selectedProgramme)}
                onClose={() => setSelectedProgramme(null)}
                ariaLabel={selectedProgramme ? `Butiran Program ${selectedProgramme.name}` : 'Butiran Program'}
            >
                {selectedProgramme && (
                    <div className="bg-white rounded-[28px] shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200/90 max-h-[90vh] flex flex-col animate-scale-up my-auto">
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

                        <div className="p-6 sm:p-7 overflow-y-auto space-y-5">
                            <div className="space-y-2">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                    <Compass className="w-3.5 h-3.5 text-indigo-600" />
                                    Padanan Dimensi RIASEC Program
                                </span>
                                <RiasecBadges programme={selectedProgramme} showMatchScore />
                            </div>

                            {selectedProgramme.admissionChance && (
                                <div className="glossy-merit-well rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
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
                                </div>
                            )}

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

                            <div className="pt-2 flex justify-end">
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
        </UserLayout>
    );
}
