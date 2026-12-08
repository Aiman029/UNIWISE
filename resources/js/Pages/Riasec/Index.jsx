import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import {
    Compass,
    Sparkles,
    ArrowRight,
    CheckCircle,
    Clock,
    Target,
    Award,
    Wrench,
    Search,
    Palette,
    HeartHandshake,
    Briefcase,
    FileCheck2,
    BookOpen,
    RotateCcw,
} from 'lucide-react';

export default function Index() {
    const { auth } = usePage().props;
    const [savedDraftCount, setSavedDraftCount] = useState(0);

    useEffect(() => {
        const draftKey = `uniwise_imks_draft_v1_${auth?.user?.id || 'guest'}`;
        try {
            const raw = window.localStorage.getItem(draftKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                const count = parsed?.answers ? Object.keys(parsed.answers).length : 0;
                if (count > 0) setSavedDraftCount(count);
            }
        } catch {
            // Ignore storage errors
        }
    }, [auth?.user?.id]);

    const handleClearDraft = () => {
        const draftKey = `uniwise_imks_draft_v1_${auth?.user?.id || 'guest'}`;
        try {
            window.localStorage.removeItem(draftKey);
        } catch {
            // Ignore
        }
        setSavedDraftCount(0);
    };
    const traits = [
        { code: 'R', title: 'Realistik', desc: 'Praktikal, fizikal & mekanikal', icon: Wrench, color: 'border-emerald-200 bg-emerald-50/60 text-emerald-800' },
        { code: 'I', title: 'Investigatif', desc: 'Analitikal, saintifik & penyelesaian masalah', icon: Search, color: 'border-sky-200 bg-sky-50/60 text-sky-800' },
        { code: 'A', title: 'Artistik', desc: 'Kreativiti ekspresif, inovatif & seni', icon: Palette, color: 'border-purple-200 bg-purple-50/60 text-purple-800' },
        { code: 'S', title: 'Sosial', desc: 'Mendidik, membimbing & hubungan manusia', icon: HeartHandshake, color: 'border-rose-200 bg-rose-50/60 text-rose-800' },
        { code: 'E', title: 'Keusahawanan', desc: 'Kepimpinan, pengaruh & perniagaan', icon: Briefcase, color: 'border-amber-200 bg-amber-50/60 text-amber-800' },
        { code: 'C', title: 'Konvensional', desc: 'Sistematik, terperinci & organisasi data', icon: FileCheck2, color: 'border-indigo-200 bg-indigo-50/60 text-indigo-800' },
    ];

    return (
        <UserLayout activePage="riasec">
            <Head title="Penilaian RIASEC - UniWise" />

            <div className="max-w-4xl mx-auto py-6 space-y-6">
                {/* Intro Card matching Figure 3.2.1.4.2 with Elevated Aesthetics */}
                <div className="bg-white rounded-3xl shadow-sm hover:shadow-md border border-slate-200 p-8 md:p-12 text-center relative overflow-hidden transition-all">
                    <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-64 h-64 bg-sky-100/70 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 transform -translate-x-12 translate-y-12 w-64 h-64 bg-indigo-100/70 rounded-full blur-3xl pointer-events-none" />

                    {/* Compass Icon Badge */}
                    <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-tr from-sky-500 via-indigo-600 to-amber-400 p-1 shadow-xl group">
                        <div className="w-full h-full bg-white rounded-[22px] flex items-center justify-center">
                            <Compass className="w-12 h-12 text-indigo-600 animate-spin-slow" />
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider text-indigo-800 bg-indigo-50 mb-4 border border-indigo-200 shadow-sm">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Inventori Minat Kerjaya Sidek (IMKS 2013) &bull; RIASEC</span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">
                        Ujian Personaliti &amp; Minat Kerjaya IMKS
                    </h1>

                    <p className="text-sm md:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed mb-8">
                        Berdasarkan instrumen rasmi <strong>Inventori Minat Kerjaya Sidek (IMKS 2013)</strong> merangkumi 17 kluster kerjaya dan Teori Holland, sistem akan mengenal pasti Kod Tiga-Mata Holland anda serta memadankan program IPTA terbaik.
                    </p>

                    {/* Features Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-10 text-left">
                        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 flex items-start gap-3">
                            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                <CheckCircle className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="font-extrabold text-slate-900 block text-xs">170 Item IMKS 2013</span>
                                <span className="text-[11px] text-slate-500">Bahagian A &amp; B (Pilihan Y / T)</span>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 flex items-start gap-3">
                            <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                                <Clock className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="font-extrabold text-slate-900 block text-xs">Masa Diperlukan</span>
                                <span className="text-[11px] text-slate-500">Kira-kira 10–15 minit sahaja</span>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 flex items-start gap-3">
                            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                                <Award className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="font-extrabold text-slate-900 block text-xs">Padanan IPTA Pintar</span>
                                <span className="text-[11px] text-slate-500">Asasi, Diploma & Sijil 20 IPTA</span>
                            </div>
                        </div>
                    </div>

                    {/* 6 Holland Dimensions Preview Grid */}
                    <div className="text-left mb-10">
                        <span className="block text-center text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">
                            6 Dimensi Personaliti yang Diukur
                        </span>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {traits.map((t) => {
                                const Icon = t.icon;
                                return (
                                    <div
                                        key={t.code}
                                        className={`p-3 rounded-2xl border ${t.color} flex items-center gap-2.5 transition hover:scale-102`}
                                    >
                                        <div className="w-8 h-8 rounded-xl bg-white/80 shadow-sm flex items-center justify-center shrink-0">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-xs font-black">{t.title}</div>
                                            <div className="text-[10px] text-slate-600 line-clamp-1">{t.desc}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Sample Items & How to Answer Guide (Section A vs B) */}
                    <div className="text-left mb-8 p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-800">
                            <BookOpen className="w-4 h-4 text-sky-600" />
                            <span>Cara Menjawab &amp; Perbezaan Bahagian A vs B</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                            Jawab <strong>YA</strong> jika aktiviti atau bidang itu menarik minat anda, dan <strong>TIDAK</strong> jika sebaliknya. Tidak perlu memikirkan gred SPM atau kelayakan akademik semasa menjawab — pilih mengikut minat sebenar anda.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1">
                                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                                    Bahagian A (Item 1–85): Tema Pekerjaan
                                </span>
                                <p className="text-xs font-bold text-slate-800 pt-1">
                                    Contoh: "Mereka bentuk grafik, poster atau animasi"
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Pilih <strong>YA</strong> jika anda suka melakukan aktiviti tersebut.
                                </p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1">
                                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                                    Bahagian B (Item 86–170): Nama Pekerjaan
                                </span>
                                <p className="text-xs font-bold text-slate-800 pt-1">
                                    Contoh: "Jurutera Perisian / Arkitek / Guru"
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Pilih <strong>YA</strong> jika anda berminat dengan kerjaya tersebut.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Saved Draft Resume Notice */}
                    {savedDraftCount > 0 && (
                        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                            <div className="text-xs text-amber-900">
                                <strong className="block font-extrabold">
                                    Draf Ujian Ditemui ({savedDraftCount}/170 soalan telah dijawab)
                                </strong>
                                <span className="text-amber-800">
                                    Anda boleh menyambung terus dari soalan terakhir tanpa perlu bermula semula.
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={handleClearDraft}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold transition cursor-pointer shrink-0 self-start sm:self-auto"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Padam Draf</span>
                            </button>
                        </div>
                    )}

                    {/* Big Call to Action */}
                    <div className="pt-2">
                        <Link
                            href="/riasec/quiz"
                            className="inline-flex items-center gap-3 px-12 py-4 bg-sky-600 hover:bg-sky-700 text-white font-black text-base rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 active:scale-95"
                        >
                            <span>{savedDraftCount > 0 ? `SAMBUNG UJIAN (${savedDraftCount}/170)` : 'MULA UJIAN SEKARANG'}</span>
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
