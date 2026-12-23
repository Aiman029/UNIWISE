import React from 'react';
import { Head, Link } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import {
    Folder,
    Calendar,
    Award,
    ArrowRight,
    Compass,
    Eye,
    Sparkles,
    History as HistoryIcon,
    GraduationCap,
} from 'lucide-react';

export default function Index({ history = [] }) {
    const latest = history.length > 0 ? history[0] : null;
    const totalSessions = history.length;

    return (
        <UserLayout activePage="history">
            <Head title="Rekod Sejarah Penilaian - UniWise" />

            <div className="max-w-5xl mx-auto space-y-6 pb-16">
                {/* Editorial Royal Indigo Header */}
                <section
                    className="relative overflow-hidden rounded-[28px] p-6 sm:p-8 text-white shadow-xl border border-white/10"
                    style={{
                        background:
                            'radial-gradient(ellipse 65% 90% at 88% 12%, rgba(124, 58, 237, 0.44), transparent 56%), radial-gradient(ellipse 55% 75% at 8% 92%, rgba(168, 85, 247, 0.28), transparent 55%), linear-gradient(155deg, #120d2e 0%, #18133d 50%, #221a56 100%)',
                    }}
                >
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

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="space-y-2.5 max-w-xl">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] bg-white/10 text-amber-300 border border-white/15">
                                <HistoryIcon className="w-3.5 h-3.5 shrink-0" />
                                <span>Arkib Penilaian IMKS &amp; SPM</span>
                            </span>
                            <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight leading-tight">
                                Rekod{' '}
                                <span className="italic bg-gradient-to-r from-amber-300 via-amber-400 to-orange-300 bg-clip-text text-transparent pr-1">
                                    Sejarah
                                </span>{' '}
                                Penilaian
                            </h1>
                            <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
                                Semak semula keputusan SPM, graf radar personaliti RIASEC, serta senarai kursus IPTA yang pernah dipadankan bagi setiap sesi anda.
                            </p>
                        </div>

                        {latest ? (
                            <div className="grid grid-cols-3 gap-2.5 shrink-0">
                                <div className="rounded-2xl bg-white/[0.08] border border-white/14 px-4 py-3 backdrop-blur-sm text-center min-w-[96px]">
                                    <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-indigo-200/80">
                                        Jumlah Sesi
                                    </span>
                                    <span className="font-display text-2xl font-black text-white tabular-nums mt-0.5 block">
                                        {totalSessions}
                                    </span>
                                </div>
                                <div className="rounded-2xl bg-white/[0.08] border border-white/14 px-4 py-3 backdrop-blur-sm text-center min-w-[96px]">
                                    <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-indigo-200/80">
                                        Merit Terkini
                                    </span>
                                    <span className="font-display text-2xl font-black text-emerald-300 tabular-nums mt-0.5 block">
                                        {latest.merit_score}%
                                    </span>
                                </div>
                                <div className="rounded-2xl bg-white/[0.08] border border-white/14 px-4 py-3 backdrop-blur-sm text-center min-w-[96px]">
                                    <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-indigo-200/80">
                                        Dominan
                                    </span>
                                    <span className="font-mono text-sm font-black text-amber-300 mt-1.5 block truncate">
                                        {latest.holland_code_display || latest.dominant_trait}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <Link
                                href="/riasec"
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg transition shrink-0"
                            >
                                <Compass className="w-4 h-4" />
                                <span>Mula Ujian IMKS</span>
                            </Link>
                        )}
                    </div>
                </section>

                {history && history.length > 0 ? (
                    <section className="space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                            <h2 className="font-display text-sm sm:text-base font-extrabold text-slate-900">
                                Senarai Sesi Penilaian ({history.length})
                            </h2>
                            <Link
                                href="/riasec/quiz"
                                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 hover:text-indigo-900"
                            >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Ambil Ujian Baharu</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="space-y-3">
                            {history.map((item, idx) => {
                                const isLatest = idx === 0;
                                const formattedDate = new Date(item.date_generated).toLocaleDateString('ms-MY', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                });

                                return (
                                    <article
                                        key={item.session_id || idx}
                                        className={`bg-white rounded-[24px] border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs hover:shadow-md transition-all relative overflow-hidden ${
                                            isLatest
                                                ? 'border-indigo-300/90 ring-1 ring-indigo-100'
                                                : 'border-slate-200/85 hover:border-indigo-300'
                                        }`}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${
                                                isLatest ? 'bg-gradient-to-b from-violet-600 to-amber-400' : 'bg-indigo-300'
                                            }`}
                                        />

                                        <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1 pl-2">
                                            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                                                <Award className="w-5 h-5" />
                                            </div>

                                            <div className="space-y-1.5 min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
                                                        <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                                        <span>{formattedDate}</span>
                                                    </span>
                                                    {isLatest && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                            Terkini
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-display text-base font-extrabold text-slate-900 uppercase tracking-tight">
                                                        {item.dominant_trait}
                                                    </span>

                                                    {item.holland_code_display && (
                                                        <span className="font-mono text-xs font-black tracking-wider px-2.5 py-0.5 rounded-lg bg-[#18133d] text-amber-300 whitespace-nowrap">
                                                            {item.holland_code_display}
                                                        </span>
                                                    )}

                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                                                        <GraduationCap className="w-3.5 h-3.5" />
                                                        <span>Merit {item.merit_score}%</span>
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end shrink-0 pl-2 md:pl-0">
                                            <Link
                                                href={`/history/${item.session_id}`}
                                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#18133d] hover:bg-indigo-900 text-amber-300 text-xs font-extrabold shadow-xs transition active:scale-95"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                                <span>Lihat Butiran</span>
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                ) : (
                    <section className="bg-white rounded-[28px] shadow-xs border border-slate-200/85 p-12 text-center max-w-lg mx-auto">
                        <div className="w-20 h-20 mx-auto mb-5 bg-indigo-50 border border-indigo-100 rounded-3xl flex items-center justify-center text-indigo-500">
                            <Folder className="w-10 h-10" />
                        </div>

                        <h2 className="font-display text-xl font-black text-slate-900 mb-2">
                            Tiada Rekod Sejarah Lagi
                        </h2>

                        <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
                            Anda belum melengkapkan sebarang penilaian minat kerjaya IMKS 2013 (RIASEC). Mula sekarang untuk dapatkan padanan kursus IPTA anda.
                        </p>

                        <Link
                            href="/riasec"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#18133d] hover:bg-indigo-900 text-amber-300 text-xs sm:text-sm font-extrabold shadow-md transition"
                        >
                            <Compass className="w-4 h-4" />
                            <span>Mula Penilaian Sekarang</span>
                        </Link>
                    </section>
                )}
            </div>
        </UserLayout>
    );
}
