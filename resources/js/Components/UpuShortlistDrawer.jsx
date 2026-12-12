import React, { useState, useMemo } from 'react';
import ModalPortal from '@/Components/ModalPortal';
import { calculateAdmissionChance } from '@/Utils/admissionChance';
import {
    X,
    BookmarkCheck,
    ArrowUp,
    ArrowDown,
    Trash2,
    Copy,
    Check,
    School,
    ShieldCheck,
    AlertTriangle,
    Sparkles,
} from 'lucide-react';

export default function UpuShortlistDrawer({
    open,
    onClose,
    shortlist = [],
    maxChoices = 12,
    onMoveItem,
    onRemoveItem,
    onClearAll,
    formatSlipText,
    effectiveMeritScore = null,
}) {
    const [copied, setCopied] = useState(false);

    // Enrich shortlist items with live admission chance & strategic balance analysis
    const enrichedItems = useMemo(() => {
        return shortlist.map((item) => ({
            ...item,
            chance: effectiveMeritScore
                ? calculateAdmissionChance(effectiveMeritScore, item.merit, item.notes)
                : null,
        }));
    }, [shortlist, effectiveMeritScore]);

    const strategy = useMemo(() => {
        if (!effectiveMeritScore || enrichedItems.length === 0) return null;
        let safe = 0;
        let competitive = 0;
        let reach = 0;
        let interview = 0;

        enrichedItems.forEach((item) => {
            const st = item.chance?.status;
            if (st === 'tinggi') safe++;
            else if (st === 'sederhana') competitive++;
            else if (st === 'sasaran') reach++;
            else interview++;
        });

        let tip = 'Kombinasi pilihan anda seimbang antara program sasaran dan pilihan selamat.';
        let isWarning = false;
        if (safe === 0 && interview === 0 && enrichedItems.length >= 2) {
            tip =
                'Tip Strategi UPU: Anda belum mempunyai kursus "Peluang Tinggi" sebagai pelan sandaran selamat.';
            isWarning = true;
        } else if (reach === 0 && enrichedItems.length >= 3) {
            tip =
                'Semua pilihan berada dalam zon selesa — anda boleh meletakkan 1–2 kursus impian pada Pilihan #1 atau #2.';
        }

        return { safe, competitive, reach, interview, tip, isWarning };
    }, [enrichedItems, effectiveMeritScore]);

    const handleCopySlip = async () => {
        const text = formatSlipText(effectiveMeritScore);
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch {
            // Fallback textarea copy
            const el = document.createElement('textarea');
            el.value = text;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        }
    };

    return (
        <ModalPortal open={open} onClose={onClose} ariaLabel="Senarai Simulasi Pilihan UPU Saya">
            <div className="bg-white/98 backdrop-blur-xl rounded-[28px] max-w-xl w-full overflow-hidden shadow-2xl border border-white max-h-[90vh] flex flex-col animate-scale-up my-auto">
                {/* Header */}
                <div className="px-6 py-4 bg-gradient-to-r from-[#130f30] via-[#1d174c] to-[#2c226b] text-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow">
                            <BookmarkCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-black text-white">
                                Simulasi Pilihan UPU ({shortlist.length}/{maxChoices})
                            </h2>
                            <p className="text-[11px] text-purple-200/85">
                                Susun keutamaan Pilihan #1 hingga #{maxChoices} seperti permohonan rasmi UPUOnline.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                        aria-label="Tutup"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-5 overflow-y-auto space-y-4 flex-1">
                    {/* Strategy Health Meter */}
                    {strategy && (
                        <div
                            className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                                strategy.isWarning
                                    ? 'bg-amber-50/90 border-amber-300 text-amber-950'
                                    : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2 font-extrabold">
                                <span className="inline-flex items-center gap-1.5">
                                    {strategy.isWarning ? (
                                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                                    ) : (
                                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                    )}
                                    Analisis Keseimbangan Strategi UPU
                                </span>
                                <span className="text-[11px] font-bold opacity-80">
                                    Merit: {effectiveMeritScore}%
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                                <span className="px-2 py-0.5 rounded-md bg-white/90 border border-emerald-200 text-emerald-800">
                                    Selamat: {strategy.safe}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-white/90 border border-amber-200 text-amber-800">
                                    Berdaya Saing: {strategy.competitive}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-white/90 border border-sky-200 text-sky-800">
                                    Sasaran: {strategy.reach}
                                </span>
                                {strategy.interview > 0 && (
                                    <span className="px-2 py-0.5 rounded-md bg-white/90 border border-purple-200 text-purple-800">
                                        Temu Duga/Terbuka: {strategy.interview}
                                    </span>
                                )}
                            </div>

                            <p className="text-[11px] leading-relaxed opacity-90">{strategy.tip}</p>
                        </div>
                    )}

                    {/* Shortlist Ordered Cards */}
                    {enrichedItems.length > 0 ? (
                        <div className="space-y-2">
                            {enrichedItems.map((item, idx) => (
                                <div
                                    key={item.id}
                                    className="glossy-ledger-row rounded-2xl p-3 flex items-center justify-between gap-3"
                                >
                                    <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1">
                                        <span
                                            className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 ${
                                                idx < 3
                                                    ? 'bg-[#18133d] text-amber-300 shadow-xs'
                                                    : 'bg-slate-100 text-slate-700'
                                            }`}
                                        >
                                            {idx + 1}
                                        </span>

                                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
                                            {item.uniLogo ? (
                                                <img
                                                    src={item.uniLogo}
                                                    alt={item.uniCode}
                                                    className="max-w-full max-h-full object-contain"
                                                />
                                            ) : (
                                                <School className="w-4 h-4 text-indigo-600" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-black bg-slate-900 text-amber-300">
                                                    {item.code}
                                                </span>
                                                <span className="text-[11px] font-extrabold text-indigo-900">
                                                    {item.uniCode}
                                                </span>
                                                {item.merit && Number(item.merit) > 0 && (
                                                    <span className="text-[10px] font-bold text-slate-500">
                                                        &bull; {Number(item.merit).toFixed(2)}%
                                                    </span>
                                                )}
                                                {item.chance && (
                                                    <span
                                                        className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold border ${item.chance.badgeClass}`}
                                                    >
                                                        {item.chance.shortLabel}
                                                    </span>
                                                )}
                                            </div>
                                            <h4 className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                                                {item.displayTitle}
                                            </h4>
                                        </div>
                                    </div>

                                    {/* Priority Up/Down & Delete Controls */}
                                    <div className="relative z-10 flex items-center gap-1 shrink-0">
                                        <button
                                            type="button"
                                            disabled={idx === 0}
                                            onClick={() => onMoveItem(idx, -1)}
                                            title="Naikkan keutamaan"
                                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                                        >
                                            <ArrowUp className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={idx === enrichedItems.length - 1}
                                            onClick={() => onMoveItem(idx, 1)}
                                            title="Turunkan keutamaan"
                                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                                        >
                                            <ArrowDown className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onRemoveItem(item.id)}
                                            title="Padam pilihan"
                                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-10 text-center space-y-2">
                            <Sparkles className="w-9 h-9 text-slate-300 mx-auto" />
                            <h3 className="text-sm font-extrabold text-slate-700">
                                Tiada program disimpan lagi
                            </h3>
                            <p className="text-xs text-slate-500 max-w-xs mx-auto">
                                Klik ikon penanda buku pada mana-mana kad program untuk membina senarai keutamaan Pilihan #1 hingga #{maxChoices} anda.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                {enrichedItems.length > 0 && (
                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={onClearAll}
                            className="text-xs font-bold text-rose-600 hover:text-rose-800 underline cursor-pointer"
                        >
                            Kosongkan Semua
                        </button>

                        <button
                            type="button"
                            onClick={handleCopySlip}
                            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold shadow transition cursor-pointer ${
                                copied
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-[#18133d] hover:bg-indigo-900 text-amber-300'
                            }`}
                        >
                            {copied ? (
                                <>
                                    <Check className="w-4 h-4" />
                                    <span>Slip Disalin!</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-4 h-4" />
                                    <span>Salin Slip Kod UPU</span>
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </ModalPortal>
    );
}
