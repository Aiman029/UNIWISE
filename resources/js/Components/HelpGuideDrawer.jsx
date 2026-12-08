import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import {
    X,
    BookOpen,
    GraduationCap,
    Compass,
    Sparkles,
    HelpCircle,
    CheckCircle2,
    ArrowRight,
    Layers,
    TrendingUp,
} from 'lucide-react';

export default function HelpGuideDrawer({ open, onClose }) {
    const [activeTab, setActiveTab] = useState('aliran');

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

    const tabs = [
        { id: 'aliran', label: 'Cara Guna (3 Langkah)' },
        { id: 'kamus', label: 'Kamus Istilah' },
        { id: 'faq', label: 'Soalan Lazim' },
    ];

    return createPortal(
        <div className="fixed inset-0 z-[100] overflow-hidden overscroll-none" role="dialog" aria-modal="true" aria-label="Panduan Penggunaan UniWise">
            {/* Backdrop */}
            <div
                onClick={onClose}
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] animate-fade-in"
                aria-hidden="true"
            />

            {/* Right Slide-Over Panel */}
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-fade-in">
                {/* Header */}
                <div className="p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/30 text-amber-300 flex items-center justify-center shrink-0">
                            <HelpCircle className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="font-display text-base font-extrabold leading-tight">
                                Pusat Panduan UniWise
                            </h2>
                            <p className="text-[11px] text-slate-300 mt-0.5">
                                Panduan ringkas memahami aliran &amp; keputusan sistem
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
                        aria-label="Tutup panduan"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tab Bar */}
                <div className="px-4 pt-3 pb-2 bg-slate-50 border-b border-slate-200 flex gap-1.5">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                                activeTab === tab.id
                                    ? 'bg-blue-600 text-white shadow-xs'
                                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {activeTab === 'aliran' && (
                        <div className="space-y-3.5">
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Ikuti <strong>3 langkah mudah</strong> ini untuk mendapatkan senarai program pengajian IPTA yang sepadan dengan minat kerjaya dan keputusan SPM anda:
                            </p>

                            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                                        1
                                    </span>
                                    <div className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                                        <GraduationCap className="w-4 h-4 text-blue-600" />
                                        <span>Masukkan Keputusan SPM</span>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed pl-9">
                                    Pilih aliran dan masukkan gred sebenar atau <strong>keputusan percubaan SPM</strong>. Sistem akan mengira anggaran skor merit (8 subjek terbaik) secara automatik.
                                </p>
                                <div className="pl-9">
                                    <Link
                                        href="/spm-results"
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                                    >
                                        <span>Pergi ke Keputusan SPM</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-xl bg-purple-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                                        2
                                    </span>
                                    <div className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                                        <Compass className="w-4 h-4 text-purple-600" />
                                        <span>Jawab Ujian Minat IMKS 2013</span>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed pl-9">
                                    Jawab 170 item <strong>YA</strong> atau <strong>TIDAK</strong> (Bahagian A: Tema Pekerjaan, Bahagian B: Nama Pekerjaan). Jawapan anda disimpan sebagai draf secara automatik jika perlu berehat.
                                </p>
                                <div className="pl-9">
                                    <Link
                                        href="/riasec"
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 hover:underline"
                                    >
                                        <span>Pergi ke Ujian IMKS</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-xl bg-amber-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                                        3
                                    </span>
                                    <div className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                                        <Sparkles className="w-4 h-4 text-amber-600" />
                                        <span>Semak Kod Holland &amp; Program IPTA</span>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed pl-9">
                                    Lihat <strong>Kod Tiga-Mata Holland</strong> anda (cth: <code>ARC</code>), tapis kursus mengikut peluang kemasukan, dan semak syarat khas atau temu duga bagi setiap program.
                                </p>
                                <div className="pl-9">
                                    <Link
                                        href="/directory"
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline"
                                    >
                                        <span>Terokai Direktori IPTA</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'kamus' && (
                        <div className="space-y-3">
                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                                <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <Compass className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>Kod Tiga-Mata Holland (cth: ARC, SEA)</span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    Gabungan <strong>3 dimensi minat paling tinggi</strong> anda mengikut susunan. Huruf pertama ialah minat utama, diikuti sokongan ke-2 dan ke-3. Jika berlaku markah seri, semua kombinasi kod sah akan dipaparkan (cth: <code>ARC, ACR</code>).
                                </p>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                                <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <Layers className="w-3.5 h-3.5 text-sky-600" />
                                    <span>Lencana Multi-RIASEC (2–3 Warna)</span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    Setiap program IPTA mempunyai 2 hingga 3 tret RIASEC (1 tret <strong>Utama</strong> + 1–2 sub-tret). Tanda <strong>✓</strong> bermaksud tret tersebut sepadan dengan profil Top 3 anda, dan peratusan <strong>Sepadan</strong> menunjukkan tahap keserasian.
                                </p>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                                <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Penunjuk Peluang Kemasukan UPU</span>
                                </div>
                                <ul className="text-xs text-slate-600 leading-relaxed space-y-1 pt-0.5 list-disc pl-4">
                                    <li><strong className="text-emerald-700">Peluang Tinggi:</strong> Merit anda sama atau melebihi purata kemasukan lepas.</li>
                                    <li><strong className="text-amber-700">Berdaya Saing:</strong> Merit anda hampir dengan purata lepas (beza dalam 3.5%).</li>
                                    <li><strong className="text-sky-700">Sasaran Tinggi:</strong> Jurang merit melebihi 3.5% — masih boleh dijadikan pilihan aspirasi.</li>
                                    <li><strong className="text-purple-700">Temuduga / Asas:</strong> Memerlukan temu duga, ujian bakat atau penilaian khas universiti.</li>
                                </ul>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                                <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                                    <span>6 Dimensi RIASEC</span>
                                </div>
                                <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] text-slate-700">
                                    <div><strong>R</strong> — Realistik (Praktikal)</div>
                                    <div><strong>I</strong> — Investigatif (Analitikal)</div>
                                    <div><strong>A</strong> — Artistik (Kreatif)</div>
                                    <div><strong>S</strong> — Sosial (Membantu)</div>
                                    <div><strong>E</strong> — Keusahawanan (Memimpin)</div>
                                    <div><strong>C</strong> — Konvensional (Teratur)</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'faq' && (
                        <div className="space-y-3">
                            {[
                                {
                                    q: 'Bolehkah saya guna keputusan percubaan SPM?',
                                    a: 'Ya! Anda boleh memasukkan keputusan percubaan SPM terlebih dahulu untuk meneroka halatuju dan mengemaskininya semula selepas keputusan rasmi dikeluarkan.',
                                },
                                {
                                    q: 'Perlukah saya memikirkan gred SPM semasa menjawab kuiz IMKS?',
                                    a: 'Tidak perlu. Jawab YA atau TIDAK berdasarkan minat dan kesukaan sebenar anda. Sistem akan menggabungkan minat dan kelayakan SPM anda secara automatik pada peringkat keputusan.',
                                },
                                {
                                    q: 'Bagaimana jika saya terkeluar di tengah-tengah 170 soalan?',
                                    a: 'Jangan risau — jawapan anda disimpan secara automatik pada pelayar ini. Apabila anda kembali ke halaman kuiz, anda boleh menyambung dari soalan terakhir yang dijawab.',
                                },
                                {
                                    q: 'Bolehkah saya mengambil ujian semula atau melihat keputusan lama?',
                                    a: 'Ya, anda boleh mengulangi ujian pada bila-bila masa. Semua keputusan terdahulu disimpan dalam menu Rekod Sejarah untuk perbandingan.',
                                },
                            ].map((item, idx) => (
                                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                                    <div className="text-xs font-extrabold text-slate-900 flex items-start gap-1.5">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                                        <span>{item.q}</span>
                                    </div>
                                    <p className="text-xs text-slate-600 leading-relaxed pl-5">
                                        {item.a}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
                    >
                        Faham, Tutup Panduan
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
