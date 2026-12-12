import React, { useMemo } from 'react';
import ModalPortal from '@/Components/ModalPortal';
import RiasecBadges from '@/Components/RiasecBadges';
import {
    cleanRequirementText,
    getEstimatedDuration,
    getNextPathwaySummary,
} from '@/Utils/institutions';
import {
    X,
    School,
    Scale,
    Bookmark,
    BookmarkCheck,
    Crown,
    Clock,
    Compass,
    GraduationCap,
    Trash2,
} from 'lucide-react';

export default function ProgrammeCompareModal({
    open,
    onClose,
    programmes = [],
    onRemoveProgramme,
    onClearAll,
    effectiveMeritScore = null,
    hasRiasecProfile = false,
    isSavedFn,
    onToggleSave,
}) {
    // Identify best admission chance & best RIASEC match among compared programmes
    const highlights = useMemo(() => {
        if (programmes.length < 2) return { bestMeritId: null, bestRiasecId: null };

        let bestMeritId = null;
        let bestDiff = -Infinity;

        let bestRiasecId = null;
        let bestRiasecScore = -1;

        programmes.forEach((p) => {
            if (p.merit && Number(p.merit) > 0) {
                // Higher scoreDiff (or lower cutoff merit when no student merit) = more accessible
                const metric =
                    p.admissionChance?.scoreDiff !== null && p.admissionChance?.scoreDiff !== undefined
                        ? p.admissionChance.scoreDiff
                        : 100 - Number(p.merit);
                if (metric > bestDiff) {
                    bestDiff = metric;
                    bestMeritId = p.id;
                }
            }

            const rScore = p.riasec_match?.score ?? 0;
            if (hasRiasecProfile && rScore > bestRiasecScore) {
                bestRiasecScore = rScore;
                bestRiasecId = p.id;
            }
        });

        if (bestRiasecScore <= 0) bestRiasecId = null;
        return { bestMeritId, bestRiasecId };
    }, [programmes, hasRiasecProfile]);

    return (
        <ModalPortal
            open={open && programmes.length > 0}
            onClose={onClose}
            ariaLabel="Perbandingan Program Sebelah-Menyebelah"
        >
            <div className="bg-white/98 backdrop-blur-xl rounded-[28px] max-w-5xl w-full overflow-hidden shadow-2xl border border-white max-h-[92vh] flex flex-col animate-scale-up my-auto">
                {/* Header */}
                <div className="px-6 py-4 bg-gradient-to-r from-[#130f30] via-[#1d174c] to-[#162347] text-white flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center text-amber-300 shrink-0">
                            <Scale className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                                Perbandingan Program Sebelah-Menyebelah ({programmes.length}/3)
                            </h2>
                            <p className="text-[11px] text-sky-200/85">
                                Bandingkan merit kemasukan, tempoh pengajian, padanan RIASEC, dan syarat SPM secara terus.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {programmes.length > 1 && (
                            <button
                                type="button"
                                onClick={onClearAll}
                                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 text-xs font-bold text-rose-200 hover:text-white border border-white/15 transition cursor-pointer"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Kosongkan</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                            aria-label="Tutup perbandingan"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Matrix Body */}
                <div className="p-5 sm:p-6 overflow-y-auto">
                    <div
                        className={`grid grid-cols-1 gap-4 ${
                            programmes.length === 2
                                ? 'md:grid-cols-2'
                                : programmes.length >= 3
                                ? 'lg:grid-cols-3'
                                : 'max-w-lg mx-auto'
                        }`}
                    >
                        {programmes.map((prog) => {
                            const saved = isSavedFn ? isSavedFn(prog.id) : false;
                            const isBestMerit = highlights.bestMeritId === prog.id;
                            const isBestRiasec = highlights.bestRiasecId === prog.id;
                            const hasNumericMerit = prog.merit && Number(prog.merit) > 0;

                            return (
                                <div
                                    key={prog.id}
                                    className="glossy-course-card rounded-3xl p-5 flex flex-col justify-between gap-4 border border-slate-200/80"
                                >
                                    <div className="relative z-10 space-y-4">
                                        {/* Top Crest + Remove + Winner Badges */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0 shadow-xs">
                                                    {prog.uniLogo ? (
                                                        <img
                                                            src={prog.uniLogo}
                                                            alt={prog.uniCode}
                                                            className="max-w-full max-h-full object-contain"
                                                        />
                                                    ) : (
                                                        <School className="w-5 h-5 text-indigo-600" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-black bg-slate-900 text-amber-300">
                                                            {prog.code}
                                                        </span>
                                                        <span className="text-xs font-black text-indigo-950">
                                                            {prog.uniCode}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">
                                                        {prog.institution}
                                                    </p>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => onRemoveProgramme(prog.id)}
                                                title="Keluarkan dari perbandingan"
                                                className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>

                                        {/* Winner Crown Chips */}
                                        {(isBestMerit || isBestRiasec) && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {isBestMerit && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                                        <Crown className="w-3 h-3 text-emerald-600" />
                                                        Peluang Merit Terbaik
                                                    </span>
                                                )}
                                                {isBestRiasec && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-violet-100 text-violet-800 border border-violet-300">
                                                        <Compass className="w-3 h-3 text-violet-600" />
                                                        Minat Paling Serasi
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* Title */}
                                        <h3 className="text-base font-black text-slate-900 leading-snug">
                                            {prog.displayTitle}
                                        </h3>

                                        {/* Level & Duration Row */}
                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-200/70">
                                                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                                                    <GraduationCap className="w-3 h-3" /> Peringkat
                                                </span>
                                                <span className="font-extrabold text-slate-800 block mt-0.5">
                                                    {prog.level === 'Foundation'
                                                        ? 'Asasi'
                                                        : prog.level === 'Certificate'
                                                        ? 'Sijil'
                                                        : prog.level}
                                                </span>
                                            </div>
                                            <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-200/70">
                                                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> Tempoh
                                                </span>
                                                <span className="font-extrabold text-slate-800 block mt-0.5">
                                                    {getEstimatedDuration(prog.level)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Merit & Chance Well */}
                                        <div className="glossy-merit-well rounded-2xl p-3 space-y-2 border border-slate-200/60">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-bold text-slate-500">Merit UPU</span>
                                                <span className="text-sm font-black text-slate-900 tabular-nums">
                                                    {hasNumericMerit
                                                        ? `${Number(prog.merit).toFixed(2)}%`
                                                        : prog.isInterview
                                                        ? 'Temu Duga'
                                                        : 'Syarat Asas'}
                                                </span>
                                            </div>

                                            {hasNumericMerit && (
                                                <div className="relative h-2 rounded-full glossy-liquid-track">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400 glossy-liquid-fill"
                                                        style={{
                                                            width: `${Math.min(100, Number(prog.merit))}%`,
                                                        }}
                                                    />
                                                    {effectiveMeritScore && (
                                                        <div
                                                            title={`Merit: ${effectiveMeritScore}%`}
                                                            className="absolute -top-1 w-1.5 h-4 rounded-full bg-slate-950 ring-2 ring-white"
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

                                            {prog.admissionChance && (
                                                <div className="flex items-center justify-between pt-1">
                                                    <span className="text-[11px] font-semibold text-slate-500">
                                                        Status Anda
                                                    </span>
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${prog.admissionChance.badgeClass}`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${prog.admissionChance.indicatorClass}`}
                                                        />
                                                        {prog.admissionChance.shortLabel}{' '}
                                                        {prog.admissionChance.diffFormatted &&
                                                            `(${prog.admissionChance.diffFormatted})`}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Holland RIASEC */}
                                        <div className="space-y-1.5">
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                                                Dimensi Holland RIASEC
                                            </span>
                                            <RiasecBadges
                                                programme={prog}
                                                compact
                                                showPrimaryTag
                                                showMatchScore={hasRiasecProfile}
                                            />
                                        </div>

                                        {/* Entry Requirements */}
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                                                Syarat Minimum SPM
                                            </span>
                                            <p className="text-[11px] text-slate-600 leading-relaxed bg-slate-50/90 p-3 rounded-xl border border-slate-200/70">
                                                {cleanRequirementText(prog.entry_requirement)}
                                            </p>
                                        </div>

                                        {/* Next Pathway */}
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                                                Halatuju Selepas Tamat
                                            </span>
                                            <p className="text-[11px] text-slate-600 leading-relaxed">
                                                {getNextPathwaySummary(prog.level, prog.isTVET)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Save to UPU Shortlist CTA */}
                                    {onToggleSave && (
                                        <button
                                            type="button"
                                            onClick={() => onToggleSave(prog)}
                                            className={`relative z-10 w-full py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                                saved
                                                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                                                    : 'bg-[#18133d] hover:bg-indigo-900 text-white'
                                            }`}
                                        >
                                            {saved ? (
                                                <>
                                                    <BookmarkCheck className="w-4 h-4" />
                                                    <span>Disimpan dalam Pilihan UPU</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Bookmark className="w-4 h-4" />
                                                    <span>Simpan ke Pilihan UPU</span>
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </ModalPortal>
    );
}
