import React, { useState, useMemo } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import RiasecRadarChart from '@/Components/RiasecRadarChart';
import RiasecBadges from '@/Components/RiasecBadges';
import ImksBreakdownCard from '@/Components/ImksBreakdownCard';
import InfoTooltip from '@/Components/InfoTooltip';
import ModalPortal from '@/Components/ModalPortal';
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
    School,
    X,
    FileText,
    Search,
    Filter,
    SlidersHorizontal,
    Sparkles,
    Target,
    TrendingUp,
    HelpCircle,
    Compass,
    Bookmark,
    BookmarkCheck,
} from 'lucide-react';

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

    // Extract unique institutions from the matched programmes
    const institutions = useMemo(() => {
        const set = new Set();
        programmes.forEach((p) => {
            if (p.institution) set.add(p.institution);
        });
        return Array.from(set).sort();
    }, [programmes]);

    // Attach calculated chance to every programme
    const programmesWithChance = useMemo(() => {
        return programmes.map((p) => {
            const chance = calculateAdmissionChance(meritScore, p.merit, p.notes);
            return {
                ...p,
                admissionChance: chance,
            };
        });
    }, [programmes, meritScore]);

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

    return (
        <UserLayout activePage="riasec">
            <Head title="Keputusan Penilaian RIASEC & Padanan Program IPTA" />

            <div className="max-w-5xl mx-auto space-y-8">
                {/* Result Hero Banner matching Figure 3.2.1.4.5 */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 md:p-10">
                    <div className="flex flex-col lg:flex-row items-center gap-8">
                        {/* Radar Chart Display */}
                        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                GRAF PERSONALITI RIASEC
                            </span>
                            <RiasecRadarChart scores={riasecScores} size={280} maxVal={scoreMax} />
                        </div>

                        {/* Trait Explanation & Dominant Trait Card */}
                        <div className="w-full lg:w-1/2 space-y-4">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200">
                                <Award className="w-3.5 h-3.5" />
                                Profil Personaliti Dominan
                            </span>

                            <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight uppercase">
                                Personaliti Dominan Anda Ialah: <br />
                                <span className="text-sky-600 underline decoration-sky-300">
                                    {traitInfo.name || dominantTrait?.toUpperCase()}
                                </span>
                            </h1>

                            <p className="text-sm font-semibold text-slate-700">
                                {traitInfo.tagline}
                            </p>

                            <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                                {traitInfo.description}
                            </p>

                            {/* Student's Top 2 / Top 3 Combined Holland Profile */}
                            {resolvedTopTraits.length > 0 && (
                                <div className="bg-gradient-to-br from-sky-50/80 to-indigo-50/70 p-4 rounded-2xl border border-sky-200/80 space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                                            <Compass className="w-3.5 h-3.5 text-sky-600" />
                                            Gabungan Top {resolvedTopTraits.length} Dimensi RIASEC Anda
                                        </span>
                                        {(imksResult?.holland_code_display || hollandCode) && (
                                            <span className="font-mono text-sm sm:text-base font-black tracking-wider px-3.5 py-1 rounded-xl bg-slate-900 text-amber-300 shadow-xs">
                                                Kod: {imksResult?.holland_code_display || hollandCode}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {resolvedTopTraits.map((item) => {
                                            const meta = RIASEC_META[item.trait];
                                            return (
                                                <div
                                                    key={item.trait}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border shadow-2xs ${
                                                        item.rank === 1
                                                            ? meta?.primaryBadgeClass || 'bg-sky-100 text-sky-900 border-sky-300'
                                                            : meta?.badgeClass || 'bg-white text-slate-700 border-slate-200'
                                                    }`}
                                                >
                                                    <span className={`w-2 h-2 rounded-full ${meta?.dotClass || 'bg-sky-500'}`} />
                                                    <span>
                                                        #{item.rank} {item.trait}
                                                    </span>
                                                    <span className="text-[10px] opacity-75 font-semibold">
                                                        ({item.rank === 1 ? 'Utama' : `Sub ${item.rank - 1}`} • {item.score}/{scoreMax})
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <div className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                                    Markah Merit SPM Anda:
                                    <span className="ml-1.5 font-black text-sky-700 text-sm">
                                        {meritScore}%
                                    </span>
                                </div>

                                <div className="text-xs font-medium text-slate-500 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-xl border border-indigo-100">
                                    Program Dipadankan:
                                    <span className="ml-1 font-black text-sm">
                                        {programmes.length} Pilihan
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* IMKS 2013 Cluster & Rounded/Exact Breakdown */}
                <ImksBreakdownCard imksResult={imksResult} />

                {/* Peluang Kemasukan Quick Stats Pill Bar */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-sky-600" />
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                                Analisis Peluang Kemasukan UPU Berdasarkan Skor Merit ({meritScore}%)
                            </h3>
                            <InfoTooltip
                                title="Bagaimana Peluang Kemasukan Dianggarkan?"
                                ariaLabel="Penjelasan peluang kemasukan"
                            >
                                <p>
                                    Anggaran ini membandingkan <strong>Skor Merit SPM anda ({meritScore}%)</strong> dengan purata merit kemasukan UPU tahun-tahun lepas:
                                </p>
                                <p>
                                    • <strong>Peluang Tinggi:</strong> Merit anda sama atau melebihi purata lepas.<br />
                                    • <strong>Berdaya Saing:</strong> Merit anda menghampiri purata lepas (beza ≤ 3.5%).<br />
                                    • <strong>Sasaran Tinggi:</strong> Jurang merit &gt; 3.5% (pilihan aspirasi).<br />
                                    • <strong>Temuduga / Asas:</strong> Memerlukan temu duga atau ujian khas.
                                </p>
                            </InfoTooltip>
                        </div>
                        <span className="text-[11px] text-slate-400">
                            Klik mana-mana lencana di bawah untuk menapis senarai
                        </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <button
                            type="button"
                            onClick={() => setSelectedChance(selectedChance === 'tinggi' ? 'all' : 'tinggi')}
                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                                selectedChance === 'tinggi'
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-300'
                                    : 'bg-emerald-50/70 border-emerald-200 hover:bg-emerald-100/60 text-emerald-900'
                            }`}
                        >
                            <div>
                                <span className="text-[11px] font-bold block">Peluang Tinggi</span>
                                <span className="text-[10px] opacity-80">Melepasi purata lepas</span>
                            </div>
                            <span className="text-lg font-black">{stats.tinggi}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setSelectedChance(selectedChance === 'sederhana' ? 'all' : 'sederhana')}
                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                                selectedChance === 'sederhana'
                                    ? 'bg-amber-500 text-white border-amber-500 shadow-md ring-2 ring-amber-300'
                                    : 'bg-amber-50/70 border-amber-200 hover:bg-amber-100/60 text-amber-900'
                            }`}
                        >
                            <div>
                                <span className="text-[11px] font-bold block">Berdaya Saing</span>
                                <span className="text-[10px] opacity-80">Hampir purata (≤ 3.5%)</span>
                            </div>
                            <span className="text-lg font-black">{stats.sederhana}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setSelectedChance(selectedChance === 'sasaran' ? 'all' : 'sasaran')}
                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                                selectedChance === 'sasaran'
                                    ? 'bg-sky-600 text-white border-sky-600 shadow-md ring-2 ring-sky-300'
                                    : 'bg-sky-50/70 border-sky-200 hover:bg-sky-100/60 text-sky-900'
                            }`}
                        >
                            <div>
                                <span className="text-[11px] font-bold block">Sasaran Tinggi</span>
                                <span className="text-[10px] opacity-80">Beza &gt; 3.5% (Aspirasi)</span>
                            </div>
                            <span className="text-lg font-black">{stats.sasaran}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setSelectedChance(selectedChance === 'temuduga' ? 'all' : 'temuduga')}
                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                                selectedChance === 'temuduga'
                                    ? 'bg-purple-600 text-white border-purple-600 shadow-md ring-2 ring-purple-300'
                                    : 'bg-purple-50/70 border-purple-200 hover:bg-purple-100/60 text-purple-900'
                            }`}
                        >
                            <div>
                                <span className="text-[11px] font-bold block">Temuduga / Asas</span>
                                <span className="text-[10px] opacity-80">Ujian Khas / Terbuka</span>
                            </div>
                            <span className="text-lg font-black">{stats.temuduga}</span>
                        </button>
                    </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
                    <div className="flex flex-col md:flex-row items-center gap-3">
                        {/* Search Bar */}
                        <div className="relative w-full md:flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Cari mengikut nama program, kod UPU (cth: UA4481001), atau universiti..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-9 py-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Sort Dropdown */}
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 whitespace-nowrap">
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                <span>Susun:</span>
                            </div>
                            <select
                                value={selectedSort}
                                onChange={(e) => setSelectedSort(e.target.value)}
                                className="w-full md:w-auto text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                            >
                                <option value="riasec_desc">Keserasian RIASEC + Peluang</option>
                                <option value="chance_desc">Peluang Kemasukan Tertinggi</option>
                                <option value="merit_desc">Merit UPU Tertinggi ke Terendah</option>
                                <option value="merit_asc">Merit UPU Terendah ke Tertinggi</option>
                                <option value="name_asc">Nama Program (A - Z)</option>
                            </select>
                        </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 text-xs">
                        <div className="flex items-center gap-1 text-slate-500 font-bold mr-1">
                            <Filter className="w-3 h-3" />
                            <span>Penapis:</span>
                        </div>

                        {/* University Filter */}
                        <select
                            value={selectedInst}
                            onChange={(e) => setSelectedInst(e.target.value)}
                            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 max-w-xs truncate"
                        >
                            <option value="all">Semua Institusi ({institutions.length})</option>
                            {institutions.map((inst, idx) => (
                                <option key={idx} value={inst}>
                                    {inst}
                                </option>
                            ))}
                        </select>

                        {/* Level Filter */}
                        <select
                            value={selectedLevel}
                            onChange={(e) => setSelectedLevel(e.target.value)}
                            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                        >
                            <option value="all">Semua Peringkat</option>
                            <option value="Diploma">Diploma Sahaja</option>
                            <option value="Foundation">Asasi Sahaja</option>
                            <option value="Certificate">Sijil Sahaja</option>
                        </select>

                        {/* Peluang Filter */}
                        <select
                            value={selectedChance}
                            onChange={(e) => setSelectedChance(e.target.value)}
                            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                        >
                            <option value="all">Semua Peluang</option>
                            <option value="tinggi">🟢 Peluang Tinggi</option>
                            <option value="sederhana">🟡 Berdaya Saing</option>
                            <option value="sasaran">🔵 Sasaran Tinggi</option>
                            <option value="temuduga">🟣 Temuduga / Terbuka</option>
                        </select>

                        {/* RIASEC Dimension Filter */}
                        <select
                            value={selectedRiasec}
                            onChange={(e) => setSelectedRiasec(e.target.value)}
                            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                        >
                            <option value="all">Semua Dimensi RIASEC</option>
                            <option value="full_match">✨ Padanan Penuh (Semua Trait)</option>
                            {RIASEC_ORDER.map((trait) => (
                                <option key={trait} value={trait}>
                                    {RIASEC_META[trait]?.code} - {RIASEC_META[trait]?.labelMs}
                                </option>
                            ))}
                        </select>

                        {(searchQuery || selectedInst !== 'all' || selectedLevel !== 'all' || selectedChance !== 'all' || selectedRiasec !== 'all') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setSelectedInst('all');
                                    setSelectedLevel('all');
                                    setSelectedChance('all');
                                    setSelectedRiasec('all');
                                }}
                                className="text-xs font-bold text-rose-600 hover:text-rose-700 underline ml-auto"
                            >
                                Reset Penapis
                            </button>
                        )}
                    </div>
                </div>

                {/* Matched Programmes Section matching Figure 3.2.1.4.5 */}
                <div className="space-y-4">
                    {/* Quick Legend & Next Steps Guide */}
                    <div className="bg-gradient-to-r from-slate-50 via-sky-50/60 to-indigo-50/50 rounded-2xl p-4 border border-slate-200/90 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                            <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                                <Info className="w-4 h-4 text-sky-600 shrink-0" />
                                <span>Cara Membaca Kad Program &amp; Langkah Seterusnya</span>
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                Setiap kursus memaparkan <strong>2–3 lencana RIASEC</strong> (<strong>Utama</strong> + sub-tret). Tanda <strong className="text-emerald-700">✓</strong> menunjukkan tret itu sepadan dengan profil anda. Utamakan program bertanda <strong>Peluang Tinggi</strong> dan klik <strong>"Lihat Butiran"</strong> untuk menyemak syarat khas atau temu duga UPU.
                            </p>
                        </div>
                        <Link
                            href="/directory"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 font-bold transition shrink-0 self-start lg:self-auto shadow-2xs"
                        >
                            <span>Terokai Semua IPTA</span>
                            <ArrowRight className="w-3.5 h-3.5 text-sky-600" />
                        </Link>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg md:text-xl font-bold text-slate-800">
                                Program Pengajian IPTA yang Bersesuaian Dengan Profil Anda:
                            </h2>
                            <p className="text-xs text-slate-500">
                                Menunjukkan {filteredProgrammes.length} daripada {programmes.length} program IPTA yang sepadan.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShortlistOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18133d] hover:bg-indigo-900 text-amber-300 text-xs font-extrabold shadow-sm transition cursor-pointer"
                        >
                            <BookmarkCheck className="w-4 h-4" />
                            <span>Pilihan UPU ({shortlist.length}/{maxChoices})</span>
                        </button>
                    </div>

                    {filteredProgrammes && filteredProgrammes.length > 0 ? (
                        <div className="space-y-3.5">
                            {filteredProgrammes.map((prog) => {
                                const chance = prog.admissionChance;
                                const uniMeta = resolveInstitutionMeta(prog.institution);
                                const saved = isSaved(prog.id);

                                return (
                                    <div
                                        key={prog.id}
                                        className={`glossy-course-card rounded-2xl border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 relative ${chance.cardBorder}`}
                                    >
                                        <div className="relative z-10 flex items-start gap-4 flex-1">
                                            {/* Official Institution Crest */}
                                            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shadow-xs shrink-0 mt-0.5">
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

                                            <div className="space-y-1.5 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-base font-black text-slate-900 leading-snug">
                                                        {formatCourseTitle(prog.name)}
                                                    </h3>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                                    {prog.code && (
                                                        <span className="font-mono font-bold text-sky-800 bg-sky-50 px-2.5 py-0.5 rounded-md border border-sky-200">
                                                            {prog.code}
                                                        </span>
                                                    )}
                                                    <span className="font-semibold text-slate-600">
                                                        {prog.institution}
                                                    </span>
                                                    <span className="text-slate-300">•</span>
                                                    <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                                                        {prog.level}
                                                    </span>
                                                    {prog.notes && prog.notes !== '-' && (
                                                        <span className="font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                                            {prog.notes}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* RIASEC 2-3 Dimensions Badges */}
                                                <div className="pt-1">
                                                    <RiasecBadges programme={prog} showMatchScore />
                                                </div>

                                                {/* Merit Comparison & Chance Banner */}
                                                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold border ${chance.badgeClass}`}>
                                                        <span className={`w-2 h-2 rounded-full ${chance.indicatorClass}`} />
                                                        <span>{chance.shortLabel}</span>
                                                        {chance.diffFormatted && (
                                                            <span className="font-mono text-[11px] opacity-90">
                                                                ({chance.diffFormatted})
                                                            </span>
                                                        )}
                                                    </span>

                                                    {prog.merit ? (
                                                        <span className="text-[11px] text-slate-500 font-medium">
                                                            Cut-off UPU: <strong className="text-slate-800">{prog.merit}%</strong>
                                                            {' '}| Merit Anda: <strong className="text-sky-700">{meritScore}%</strong>
                                                        </span>
                                                    ) : (
                                                        <span className="text-[11px] text-slate-400 italic">
                                                            Syarat kemasukan berasaskan sesi temu duga / penilaian khas
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons: Save UPU + Details */}
                                        <div className="relative z-10 flex items-center justify-end gap-2 md:self-center shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => toggleItem(prog)}
                                                title={saved ? 'Disimpan dalam Pilihan UPU' : 'Simpan ke Pilihan UPU'}
                                                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                                    saved
                                                        ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs'
                                                        : 'bg-white hover:bg-amber-50 text-slate-700 border-slate-200 hover:border-amber-300'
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
                                                className="px-5 py-2.5 bg-[#18133d] hover:bg-indigo-900 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition cursor-pointer"
                                            >
                                                BUTIRAN
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
                            <Info className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                            <p className="text-sm font-bold text-slate-700">
                                Tiada program padanan ditemui untuk kriteria carian/penapis ini.
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                Cuba kurangkan syarat penapis atau gunakan kata kunci lain.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setSelectedInst('all');
                                    setSelectedLevel('all');
                                    setSelectedChance('all');
                                    setSelectedRiasec('all');
                                }}
                                className="mt-3 px-4 py-2 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-xl text-xs font-bold transition"
                            >
                                Tunjukkan Semua Program Padanan
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Programme Details Modal matching Figure 3.2.1.4.6 with Chance Explanation */}
            <ModalPortal
                open={Boolean(selectedProgramme)}
                onClose={() => setSelectedProgramme(null)}
                ariaLabel={selectedProgramme ? `Butiran Program ${selectedProgramme.name}` : 'Butiran Program'}
            >
                {selectedProgramme && (
                    <div className="bg-sky-600 text-white rounded-3xl shadow-2xl max-w-xl w-full p-8 relative animate-scale-up border-4 border-sky-500 max-h-[90vh] overflow-y-auto my-auto">
                        <button
                            type="button"
                            onClick={() => setSelectedProgramme(null)}
                            className="absolute top-5 right-5 p-2 rounded-full bg-sky-700/60 hover:bg-sky-800 text-white transition cursor-pointer"
                            aria-label="Tutup butiran program"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-start gap-4 mb-6">
                            <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-md shrink-0">
                                {resolveInstitutionMeta(selectedProgramme.institution)?.logo ? (
                                    <img
                                        src={resolveInstitutionMeta(selectedProgramme.institution).logo}
                                        alt={selectedProgramme.institution}
                                        className="max-w-full max-h-full object-contain"
                                    />
                                ) : (
                                    <School className="w-7 h-7 text-sky-600" />
                                )}
                            </div>
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                                    {selectedProgramme.institution} • {selectedProgramme.level}
                                    {selectedProgramme.code && ` • ${selectedProgramme.code}`}
                                </span>
                                <h2 className="text-xl font-black mt-0.5 leading-snug">
                                    {formatCourseTitle(selectedProgramme.name)}
                                </h2>
                            </div>
                        </div>

                        {/* RIASEC Compatibility Breakdown */}
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 mb-4 space-y-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                                <Compass className="w-3.5 h-3.5" />
                                PADANAN DIMENSI RIASEC PROGRAM
                            </span>
                            <RiasecBadges programme={selectedProgramme} showMatchScore dark />
                        </div>

                        {/* Admission Chance Breakdown Box */}
                        {selectedProgramme.admissionChance && (
                            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 mb-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                                        <Sparkles className="w-3.5 h-3.5" />
                                        ANALISIS KELAYAKAN MERIT UPU
                                    </span>
                                    <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${selectedProgramme.admissionChance.badgeClass}`}>
                                        {selectedProgramme.admissionChance.label}
                                    </span>
                                </div>
                                <p className="text-xs text-sky-100 leading-relaxed">
                                    {selectedProgramme.admissionChance.description}
                                </p>
                                {selectedProgramme.merit && (
                                    <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                                        <div className="bg-sky-800/40 p-2.5 rounded-xl">
                                            <span className="text-sky-200 block text-[10px]">Markah Merit SPM Anda</span>
                                            <strong className="text-base text-amber-300">{meritScore}%</strong>
                                        </div>
                                        <div className="bg-sky-800/40 p-2.5 rounded-xl">
                                            <span className="text-sky-200 block text-[10px]">Purata Cut-Off UPU</span>
                                            <strong className="text-base text-white">{selectedProgramme.merit}%</strong>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* SYARAT KEMASUKAN per Figure 3.2.1.4.6 */}
                        <div className="bg-sky-700/50 backdrop-blur-sm rounded-2xl p-6 border border-sky-400/40 space-y-4">
                            <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm tracking-wider uppercase">
                                <FileText className="w-4 h-4" />
                                <span>SYARAT KEMASUKAN (SPM)</span>
                            </div>

                            <div className="text-xs text-sky-50 leading-relaxed font-medium whitespace-pre-line bg-sky-800/40 p-4 rounded-xl border border-sky-500/30">
                                {selectedProgramme.entry_requirement ||
                                    'Lulus SPM dengan minimum 3 kepujian termasuk subjek yang berkaitan.'}
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setSelectedProgramme(null)}
                                className="px-6 py-2.5 bg-white text-sky-800 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow hover:bg-sky-50 transition cursor-pointer"
                            >
                                TUTUP
                            </button>
                        </div>
                    </div>
                )}
            </ModalPortal>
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
