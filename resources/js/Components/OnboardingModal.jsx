import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import {
    Sparkles,
    GraduationCap,
    Compass,
    School,
    ArrowRight,
    ChevronLeft,
    X,
    CheckCircle2,
} from 'lucide-react';

const STEPS = [
    {
        step: 1,
        badge: 'Langkah 1 daripada 3',
        title: 'Masukkan Keputusan SPM (atau Percubaan)',
        desc: 'Mulakan dengan memilih aliran dan mengisi 4 subjek teras serta subjek elektif terbaik anda. Sistem akan mengira anggaran skor merit UPU secara automatik daripada sehingga 8 subjek terbaik.',
        icon: GraduationCap,
        accent: 'from-blue-600 to-indigo-600',
        pill: 'bg-blue-50 text-blue-700 border-blue-200',
        tip: 'Belum dapat keputusan SPM rasmi? Gunakan keputusan percubaan dahulu — anda boleh kemas kini bila-bila masa.',
    },
    {
        step: 2,
        badge: 'Langkah 2 daripada 3',
        title: 'Jawab Ujian Minat Kerjaya IMKS 2013',
        desc: 'Lengkapkan 170 item YA / TIDAK dalam Bahagian A (Tema Pekerjaan) dan Bahagian B (Nama Pekerjaan). Sistem mengenal pasti Kod Tiga-Mata Holland anda (cth: ARC atau SEA) secara rasmi.',
        icon: Compass,
        accent: 'from-purple-600 to-fuchsia-600',
        pill: 'bg-purple-50 text-purple-700 border-purple-200',
        tip: 'Gunakan kekunci Y (Ya) dan T / N (Tidak) di komputer untuk menjawab dengan lebih pantas. Draf anda disimpan automatik!',
    },
    {
        step: 3,
        badge: 'Langkah 3 daripada 3',
        title: 'Terokai Padanan Program IPTA Terbaik',
        desc: 'Lihat program Asasi, Diploma & Sijil daripada 20+ IPTA yang dipadankan mengikut gabungan 2–3 tret RIASEC anda bersama penunjuk Peluang Kemasukan berdasarkan skor merit.',
        icon: School,
        accent: 'from-amber-500 to-orange-600',
        pill: 'bg-amber-50 text-amber-800 border-amber-200',
        tip: 'Klik butang "Panduan" (?) di bar atas pada bila-bila masa jika anda perlukan penjelasan istilah atau soalan lazim.',
    },
];

export default function OnboardingModal({ open, onClose, userName, hasSpm }) {
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        if (open) {
            setStepIndex(0);
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    if (!open || typeof document === 'undefined') return null;

    const current = STEPS[stepIndex];
    const Icon = current.icon;
    const isLast = stepIndex === STEPS.length - 1;

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Selamat Datang ke UniWise"
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden overscroll-none animate-fade-in"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto overscroll-contain border border-slate-200 animate-scale-up my-auto"
            >
                {/* Top Hero Header */}
                <div className={`p-6 bg-gradient-to-r ${current.accent} text-white relative`}>
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
                        aria-label="Tutup panduan aluan"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-extrabold uppercase tracking-wider mb-3">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Selamat Datang{userName ? `, ${userName}` : ''}!</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0 shadow-sm">
                            <Icon className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold text-white/80 uppercase tracking-wider block">
                                {current.badge}
                            </span>
                            <h3 className="font-display text-lg sm:text-xl font-black leading-snug">
                                {current.title}
                            </h3>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    <p className="text-sm text-slate-600 leading-relaxed">
                        {current.desc}
                    </p>

                    <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed flex items-start gap-2.5 ${current.pill}`}>
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span className="font-medium">{current.tip}</span>
                    </div>

                    {/* Progress Dots */}
                    <div className="flex items-center justify-center gap-2 pt-1">
                        {STEPS.map((s, idx) => (
                            <button
                                key={s.step}
                                type="button"
                                onClick={() => setStepIndex(idx)}
                                aria-label={`Pergi ke langkah ${s.step}`}
                                className={`h-2 rounded-full transition-all cursor-pointer ${
                                    idx === stepIndex ? 'w-8 bg-blue-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                                }`}
                            />
                        ))}
                    </div>

                    {/* Footer Controls */}
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                        {stepIndex > 0 ? (
                            <button
                                type="button"
                                onClick={() => setStepIndex((prev) => prev - 1)}
                                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                <span>Kembali</span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2.5 rounded-xl text-slate-500 hover:text-slate-800 text-xs font-bold transition cursor-pointer"
                            >
                                Langkau
                            </button>
                        )}

                        {!isLast ? (
                            <button
                                type="button"
                                onClick={() => setStepIndex((prev) => prev + 1)}
                                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
                            >
                                <span>Seterusnya</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                {!hasSpm && (
                                    <Link
                                        href="/spm-results"
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm transition"
                                    >
                                        <span>Mula Isi SPM</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                                        hasSpm
                                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                    }`}
                                >
                                    Faham, Teruskan
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
