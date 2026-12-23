import React, { useState, useMemo } from 'react';
import { Award, ChevronDown, ChevronUp, Info, AlertTriangle, Sparkles } from 'lucide-react';
import InfoTooltip from '@/Components/InfoTooltip';

const IMKS_DIMENSION_META = [
    { code: 'R', label: 'Realistik', accent: 'from-emerald-500 to-teal-400', activeBg: 'bg-emerald-50/70 border-emerald-300 ring-emerald-200', activeText: 'text-emerald-700', chip: 'bg-emerald-100 text-emerald-800' },
    { code: 'I', label: 'Investigatif', accent: 'from-sky-500 to-blue-500', activeBg: 'bg-sky-50/70 border-sky-300 ring-sky-200', activeText: 'text-sky-700', chip: 'bg-sky-100 text-sky-800' },
    { code: 'A', label: 'Artistik', accent: 'from-purple-500 to-fuchsia-500', activeBg: 'bg-purple-50/70 border-purple-300 ring-purple-200', activeText: 'text-purple-700', chip: 'bg-purple-100 text-purple-800' },
    { code: 'S', label: 'Sosial', accent: 'from-rose-500 to-pink-500', activeBg: 'bg-rose-50/70 border-rose-300 ring-rose-200', activeText: 'text-rose-700', chip: 'bg-rose-100 text-rose-800' },
    { code: 'E', label: 'Keusahawanan', accent: 'from-amber-500 to-orange-400', activeBg: 'bg-amber-50/70 border-amber-300 ring-amber-200', activeText: 'text-amber-800', chip: 'bg-amber-100 text-amber-800' },
    { code: 'C', label: 'Konvensional', accent: 'from-indigo-600 to-violet-500', activeBg: 'bg-indigo-50/80 border-indigo-300 ring-indigo-200', activeText: 'text-indigo-700', chip: 'bg-indigo-100 text-indigo-800' },
];

const CLUSTER_NAMES = {
    'PPR-R': 'Pertanian & Perhutanan',
    'PLD-R': 'Perkhidmatan Perlindungan',
    'MHR-R': 'Pekerjaan Berkemahiran',
    'KEJ-R': 'Kejuruteraan',
    'SMT-I': 'Sains & Matematik',
    'KDP-I': 'Kaitan Perubatan',
    'UBT-I': 'Perubatan',
    'SHI-A': 'Seni & Hiburan',
    'UND-A': 'Persuratan & Perundangan',
    'SUK-S': 'Sukan',
    'SDN-S': 'Perkhidmatan Persendirian',
    'SOS-S': 'Perkhidmatan Sosial',
    'TBR-E': 'Pentadbiran Perniagaan',
    'ANP-E': 'Analisis Perniagaan',
    'NGA-E': 'Urusniaga',
    'KER-C': 'Pekerjaan Perkeranian',
    'KON-C': 'Pekerjaan Konvensional',
};

export default function ImksBreakdownCard({ imksResult }) {
    const [showClusters, setShowClusters] = useState(false);

    if (!imksResult) {
        return null;
    }

    const {
        holland_codes: hollandCodes = [],
        holland_code_display: hollandDisplay,
        has_tie: hasTie,
        undetermined,
        note,
        riasec_rounded: rounded = {},
        cluster_scores: clusters = {},
    } = imksResult;

    const topThreeCutoff = useMemo(() => {
        const sorted = Object.values(rounded)
            .map((v) => Number(v) || 0)
            .sort((a, b) => b - a);
        return sorted[2] ?? 0;
    }, [rounded]);

    const codeChips = Array.isArray(hollandCodes) && hollandCodes.length > 0
        ? hollandCodes
        : hollandDisplay
        ? [hollandDisplay]
        : [];

    return (
        <section className="glossy-console rounded-[28px] p-5 sm:p-7 space-y-5">
            {/* Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#18133d] to-violet-700 text-amber-300 flex items-center justify-center shrink-0 shadow-sm">
                        <Award className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-display text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
                            Keputusan Rasmi IMKS 2013 &amp; Pecahan 17 Kluster
                        </h3>
                        <p className="text-xs text-slate-500">
                            Ringkasan skor 6 dimensi personaliti RIASEC (skala 0–10) anda.
                        </p>
                    </div>
                </div>

                {hasTie && !undetermined && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                        <Info className="w-3.5 h-3.5 text-amber-600" />
                        Markah Seri di Top 3
                    </span>
                )}
            </div>

            {/* Holland Three-Letter Code Spotlight */}
            <div
                className={`relative overflow-hidden rounded-2xl p-5 sm:p-6 border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    undetermined
                        ? 'bg-rose-50 border-rose-200 text-rose-950'
                        : 'text-white border-white/10 shadow-lg'
                }`}
                style={
                    undetermined
                        ? undefined
                        : {
                              background:
                                  'radial-gradient(circle at 12% 20%, rgba(124, 58, 237, 0.45), transparent 50%), radial-gradient(circle at 92% 85%, rgba(168, 85, 247, 0.3), transparent 52%), #18133d',
                          }
                }
            >
                <div className="relative z-10 space-y-1.5 max-w-xl">
                    <div
                        className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.14em] ${
                            undetermined ? 'text-rose-700' : 'text-amber-300'
                        }`}
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Kod Tiga-Mata Holland Rasmi</span>
                        <InfoTooltip
                            title="Maksud Kod Tiga-Mata Holland"
                            dark={!undetermined}
                            ariaLabel="Penjelasan Kod Tiga-Mata Holland"
                        >
                            <p>
                                Gabungan <strong>3 dimensi minat tertinggi</strong> anda mengikut susunan:
                            </p>
                            <p>
                                • <strong>Huruf ke-1:</strong> Minat paling dominan<br />
                                • <strong>Huruf ke-2 &amp; ke-3:</strong> Minat sokongan utama
                            </p>
                            <p>
                                Jika dua atau lebih dimensi berkongsi markah seri pada 3 teratas, semua kombinasi sah (cth: <code>ARC, ACR</code>) akan dipaparkan.
                            </p>
                        </InfoTooltip>
                    </div>
                    <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                            undetermined ? 'text-rose-800' : 'text-indigo-100/80'
                        }`}
                    >
                        {hasTie
                            ? 'Terdapat markah seri pada kedudukan 3 teratas. Semua kombinasi Kod Tiga-Mata Holland yang sah dipaparkan di sebelah:'
                            : 'Kombinasi 3 personaliti kerjaya paling dominan berdasarkan skor bulat tertinggi anda:'}
                    </p>
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">
                    {undetermined ? (
                        <span className="font-mono text-lg sm:text-xl font-black px-4 py-2 rounded-xl bg-rose-600 text-white shadow-xs">
                            {hollandDisplay || 'Tidak Dapat Ditentukan'}
                        </span>
                    ) : (
                        codeChips.map((code, idx) => (
                            <span
                                key={code}
                                className={`font-mono text-2xl sm:text-[26px] font-black tracking-[0.18em] px-4 py-2 rounded-2xl border shadow-sm whitespace-nowrap ${
                                    idx === 0
                                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-amber-400/20'
                                        : 'bg-white/12 text-amber-200 border-white/25 backdrop-blur-sm'
                                }`}
                            >
                                {code}
                            </span>
                        ))
                    )}
                </div>
            </div>

            {note && hasTie && (
                <div
                    className={`flex items-start gap-2.5 text-xs sm:text-sm p-3.5 rounded-2xl border ${
                        undetermined
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50/90 text-amber-900 border-amber-200'
                    }`}
                >
                    {undetermined ? (
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    ) : (
                        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <span className="font-medium leading-relaxed">{note}</span>
                </div>
            )}

            {/* 6 RIASEC Dimension Score Cards with Liquid Progress Bars */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {IMKS_DIMENSION_META.map((dim) => {
                    const score = Number(rounded[dim.code] ?? 0);
                    const pct = Math.min(100, Math.max(0, (score / 10) * 100));
                    const isTopThree = !undetermined && score > 0 && score >= topThreeCutoff;

                    return (
                        <div
                            key={dim.code}
                            className={`p-3.5 rounded-2xl border transition flex flex-col gap-2.5 ${
                                isTopThree
                                    ? `${dim.activeBg} ring-1 shadow-xs`
                                    : 'bg-white/85 border-slate-200/80'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-lg font-mono text-[11px] font-black ${
                                        isTopThree ? dim.chip : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {dim.code}
                                </span>
                                {isTopThree && (
                                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-white/80 text-indigo-800 border border-indigo-200/70">
                                        Top 3
                                    </span>
                                )}
                            </div>

                            <div>
                                <div className="text-[11px] font-bold text-slate-600 truncate">
                                    {dim.label}
                                </div>
                                <div
                                    className={`font-display text-2xl font-black tabular-nums leading-tight ${
                                        isTopThree ? dim.activeText : 'text-slate-900'
                                    }`}
                                >
                                    {score}
                                    <span className="text-xs font-semibold text-slate-400 ml-0.5">
                                        /10
                                    </span>
                                </div>
                            </div>

                            <div className="h-1.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
                                <div
                                    className={`h-full rounded-full bg-gradient-to-r ${
                                        isTopThree ? dim.accent : 'from-slate-300 to-slate-400'
                                    } transition-all duration-500`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Expandable 17 Cluster Breakdown */}
            <div className="pt-3 border-t border-slate-200/70">
                <button
                    type="button"
                    onClick={() => setShowClusters((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/80 text-xs font-extrabold transition cursor-pointer"
                >
                    <span>
                        {showClusters ? 'Sembunyikan' : 'Lihat'} Pecahan Skor 17 Kluster Kerjaya IMKS
                    </span>
                    {showClusters ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                    )}
                </button>

                {showClusters && (
                    <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 animate-fade-in">
                        {Object.entries(CLUSTER_NAMES).map(([code, label]) => {
                            const val = Number(clusters[code] ?? 0);
                            return (
                                <div
                                    key={code}
                                    className="flex flex-col gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-xs"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0 truncate">
                                            <span className="font-mono font-black text-indigo-700 mr-1.5">
                                                {code}
                                            </span>
                                            <span className="text-slate-700 font-semibold">
                                                {label}
                                            </span>
                                        </div>
                                        <span className="font-black text-slate-900 tabular-nums shrink-0">
                                            {val}
                                            <span className="text-[10px] text-slate-400 font-normal">
                                                /10
                                            </span>
                                        </span>
                                    </div>
                                    <div className="h-1 w-full rounded-full bg-slate-200/70 overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                                            style={{ width: `${Math.min(100, (val / 10) * 100)}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
