import React, { useState, useMemo } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import {
    Save,
    AlertTriangle,
    Plus,
    Trash2,
    GraduationCap,
    HelpCircle,
    CheckCircle2,
    Sparkles,
    ChevronDown,
    BookOpen,
    Award,
    Info,
    ArrowRight,
    TrendingUp,
    Check,
} from 'lucide-react';
import { DataUploadOverlay } from '@/Components/Skeleton';
import SubjectPicker from '@/Components/SubjectPicker';

// Official KPM Merit Point mapping (18 pts max per subject)
const GRADE_POINTS = {
    'A+': 18,
    'A': 16,
    'A-': 14,
    'B+': 12,
    'B': 10,
    'C+': 8,
    'C': 6,
    'D': 4,
    'E': 2,
    'G': 0,
};

export default function Index({
    existingResults = [],
    existingStream = '',
    meritScore = 0,
    universalSubjects = [],
    availableElectives = [],
    electiveGroups = {},
    streams = [],
    streamPackages = {},
    grades = [],
}) {
    const { errors = {} } = usePage().props;
    const [isSaving, setIsSaving] = useState(false);
    const [inlineError, setInlineError] = useState('');

    const defaultStream = existingStream || streams[0] || '';

    // Pre-populate universal 4 core subjects
    const initialUniversal = useMemo(() => {
        return universalSubjects.map((sub) => {
            const found = existingResults.find((r) => r.subject === sub);
            return {
                subject: sub,
                grade: found ? found.grade : '',
                isUniversal: true,
            };
        });
    }, [universalSubjects, existingResults]);

    // Pre-populate 3 "Mata Pelajaran Pakej Terbaik" slots from stream + existing saved results
    const { initialPackage, initialOtherElectives } = useMemo(() => {
        const nonUniversal = existingResults.filter((r) => !universalSubjects.includes(r.subject));
        const pkg = streamPackages[defaultStream] || { defaults: [], options: [] };
        const pkgOptionSet = new Set(pkg.options || []);
        const pkgDefaults = pkg.defaults || [];

        const savedInPackage = nonUniversal.filter((r) => pkgOptionSet.has(r.subject));
        const savedBySubject = new Map(savedInPackage.map((r) => [r.subject, r.grade]));

        const usedInPkg = new Set();
        const pkgRows = [0, 1, 2].map((slotIdx) => {
            const defaultSub = pkgDefaults[slotIdx] || '';
            if (defaultSub && savedBySubject.has(defaultSub)) {
                usedInPkg.add(defaultSub);
                return { subject: defaultSub, grade: savedBySubject.get(defaultSub) };
            }
            const extraSaved = savedInPackage.find((r) => !usedInPkg.has(r.subject));
            if (extraSaved && !defaultSub) {
                usedInPkg.add(extraSaved.subject);
                return { subject: extraSaved.subject, grade: extraSaved.grade };
            }
            if (defaultSub) {
                usedInPkg.add(defaultSub);
            }
            return { subject: defaultSub, grade: '' };
        });

        // Put any leftover saved package items if defaults didn't cover them, plus non-package electives
        const leftoverNonUniversal = nonUniversal.filter((r) => !usedInPkg.has(r.subject));
        const otherRows =
            leftoverNonUniversal.length > 0
                ? leftoverNonUniversal.map((r) => ({ subject: r.subject, grade: r.grade }))
                : [
                      { subject: '', grade: '' },
                      { subject: '', grade: '' },
                  ];

        return { initialPackage: pkgRows, initialOtherElectives: otherRows };
    }, [existingResults, universalSubjects, streamPackages, defaultStream]);

    const [stream, setStream] = useState(defaultStream);
    const [universalRows, setUniversalRows] = useState(initialUniversal);
    const [packageRows, setPackageRows] = useState(initialPackage);
    const [electiveRows, setElectiveRows] = useState(initialOtherElectives);
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    const activePackageMeta = streamPackages[stream] || { defaults: [], options: [] };

    // Track duplicate subjects across all 3 sections
    const duplicateMap = useMemo(() => {
        const counts = {};
        const all = [
            ...universalRows.map((r) => r.subject.trim()),
            ...packageRows.map((r) => r.subject.trim()).filter(Boolean),
            ...electiveRows.map((r) => r.subject.trim()).filter(Boolean),
        ];
        all.forEach((s) => {
            counts[s] = (counts[s] || 0) + 1;
        });
        return counts;
    }, [universalRows, packageRows, electiveRows]);

    const hasDuplicate = useMemo(() => {
        return Object.values(duplicateMap).some((count) => count > 1);
    }, [duplicateMap]);

    // When stream changes, update "Mata Pelajaran Pakej Terbaik" automatically while preserving matching grades
    const handleStreamChange = (newStream) => {
        setInlineError('');
        setStream(newStream);

        const nextPkg = streamPackages[newStream] || { defaults: [], options: [] };
        const gradeBySubject = new Map();
        [...packageRows, ...electiveRows].forEach((r) => {
            if (r.subject && r.grade) {
                gradeBySubject.set(r.subject, r.grade);
            }
        });

        const nextDefaults = nextPkg.defaults || [];
        setPackageRows(
            [0, 1, 2].map((i) => {
                const sub = nextDefaults[i] || '';
                return {
                    subject: sub,
                    grade: sub && gradeBySubject.has(sub) ? gradeBySubject.get(sub) : '',
                };
            })
        );
    };

    // Universal grade change handler
    const handleUniversalGradeChange = (index, grade) => {
        setInlineError('');
        const updated = [...universalRows];
        updated[index].grade = grade;
        setUniversalRows(updated);
    };

    // Package row changes
    const handlePackageChange = (index, field, value) => {
        setInlineError('');
        const updated = [...packageRows];
        updated[index] = { ...updated[index], [field]: value };
        setPackageRows(updated);
    };

    // Other elective row changes
    const handleElectiveChange = (index, field, value) => {
        setInlineError('');
        const updated = [...electiveRows];
        updated[index] = { ...updated[index], [field]: value };
        setElectiveRows(updated);
    };

    const addElectiveRow = () => {
        if (electiveRows.length < 8) {
            setElectiveRows([...electiveRows, { subject: '', grade: '' }]);
        }
    };

    const removeElectiveRow = (index) => {
        setInlineError('');
        const updated = electiveRows.filter((_, i) => i !== index);
        setElectiveRows(updated);
    };

    // Live calculation of UPU Merit Score (Best 8 subjects, up to 100%)
    const liveStats = useMemo(() => {
        const validPackage = packageRows.filter((r) => r.subject.trim() && r.grade.trim());
        const validElectives = electiveRows.filter((r) => r.subject.trim() && r.grade.trim());
        const allGraded = [...universalRows, ...validPackage, ...validElectives].filter((r) => r.grade);

        if (allGraded.length === 0) {
            return {
                totalGraded: 0,
                estimatedMerit: 0,
                tier: {
                    label: 'Belum Dinilai',
                    color: 'bg-slate-100 text-slate-700 border-slate-200',
                    gaugeColor: '#94A3B8',
                    desc: 'Sila masukkan gred sekurang-kurangnya 4 subjek teras.',
                },
                isUniversalComplete: false,
                topSubjects: [],
            };
        }

        // Map subject with points and sort descending
        const scoredSubjects = allGraded
            .map((item) => ({
                subject: item.subject,
                grade: item.grade.toUpperCase(),
                points: GRADE_POINTS[item.grade.toUpperCase()] ?? 0,
            }))
            .sort((a, b) => b.points - a.points);

        const count = Math.min(scoredSubjects.length, 8);
        const topSubjects = scoredSubjects.slice(0, count);
        const totalPoints = topSubjects.reduce((acc, s) => acc + s.points, 0);
        const maxPossible = count * 18;
        const estimatedMerit = count > 0 ? Math.round((totalPoints / maxPossible) * 100 * 10) / 10 : 0;

        let tier = {
            label: 'Perlu Bimbingan',
            color: 'bg-rose-50 text-rose-700 border-rose-200',
            gaugeColor: '#F43F5E',
            desc: 'Fokus pada peluang laluan TVET, sijil kemahiran atau asasi bersyarat.',
        };

        if (estimatedMerit >= 85) {
            tier = {
                label: 'Cemerlang Tinggi 🌟',
                color: 'bg-emerald-50 text-emerald-800 border-emerald-300',
                gaugeColor: '#059669',
                desc: 'Peluang cerah untuk kursus kompetitif (Perubatan, Farmasi, Sains Komputer, Kejuruteraan).',
            };
        } else if (estimatedMerit >= 70) {
            tier = {
                label: 'Cemerlang ✨',
                color: 'bg-blue-50 text-blue-800 border-blue-300',
                gaugeColor: '#2563EB',
                desc: 'Kelayakan kukuh bagi kebanyakan program Ijazah Sarjana Muda & Asasi IPTA.',
            };
        } else if (estimatedMerit >= 55) {
            tier = {
                label: 'Kepujian 👍',
                color: 'bg-indigo-50 text-indigo-800 border-indigo-300',
                gaugeColor: '#6366F1',
                desc: 'Sangat sesuai untuk program Diploma Universiti Awam & Politeknik Premier.',
            };
        } else if (estimatedMerit >= 40) {
            tier = {
                label: 'Lulus 📋',
                color: 'bg-amber-50 text-amber-800 border-amber-300',
                gaugeColor: '#D97706',
                desc: 'Kelayakan asas untuk laluan Diploma Politeknik Konvensional atau Sijil Kolej Komuniti.',
            };
        }

        const isUniversalComplete = universalRows.every((r) => !!r.grade);

        return {
            totalGraded: allGraded.length,
            estimatedMerit,
            tier,
            isUniversalComplete,
            topSubjects,
        };
    }, [universalRows, packageRows, electiveRows]);

    // Color styling for selected grade badges
    const getGradeStyle = (grade) => {
        if (!grade) return 'bg-white text-slate-400 border-slate-200';
        if (['A+', 'A', 'A-'].includes(grade)) {
            return 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold';
        }
        if (['B+', 'B'].includes(grade)) {
            return 'bg-blue-50 text-blue-700 border-blue-300 font-bold';
        }
        if (['C+', 'C'].includes(grade)) {
            return 'bg-indigo-50 text-indigo-700 border-indigo-300 font-bold';
        }
        if (['D', 'E'].includes(grade)) {
            return 'bg-amber-50 text-amber-700 border-amber-300 font-bold';
        }
        return 'bg-slate-100 text-slate-700 border-slate-300 font-bold';
    };

    // Pre-submit validation
    const handlePreSubmit = (e) => {
        e.preventDefault();
        setInlineError('');

        // Check 4 mandatory universal subjects
        const missingUniversal = universalRows.some((r) => !r.grade);
        if (missingUniversal) {
            setInlineError('Sila lengkapkan gred untuk kesemua 4 Mata Pelajaran Teras (Universal).');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        // Check incomplete other electives (either subject or grade missing when the other is filled)
        const incompleteElectives = electiveRows.some(
            (r) => (r.subject && !r.grade) || (!r.subject && r.grade)
        );
        if (incompleteElectives) {
            setInlineError('Sila pastikan subjek elektif yang dipilih mempunyai gred yang lengkap.');
            return;
        }

        // Also check if user chose a grade in Pakej Terbaik without selecting a subject
        const incompletePackage = packageRows.some((r) => !r.subject && r.grade);
        if (incompletePackage) {
            setInlineError('Sila pilih mata pelajaran bagi gred Pakej Terbaik yang telah diisi.');
            return;
        }

        if (hasDuplicate) {
            setInlineError('Terdapat mata pelajaran berulang. Sila pastikan setiap subjek unik.');
            return;
        }

        setShowConfirmModal(true);
    };

    // Confirm submission
    const handleConfirmSave = () => {
        setShowConfirmModal(false);
        setIsSaving(true);

        const validPackage = packageRows.filter((r) => r.subject && r.grade);
        const validElectives = electiveRows.filter((r) => r.subject && r.grade);
        const combined = [...universalRows, ...validPackage, ...validElectives].map((r) => ({
            subject: r.subject.trim(),
            grade: r.grade.trim(),
        }));

        router.post(
            '/spm-results',
            {
                stream,
                results: combined,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setIsSaving(false);
                },
            }
        );
    };

    // Radial gauge calculation (SVG circle)
    const circleRadius = 52;
    const circumference = 2 * Math.PI * circleRadius;
    const strokeDashoffset =
        circumference - (Math.min(Math.max(liveStats.estimatedMerit, 0), 100) / 100) * circumference;

    const universalDone = universalRows.filter((r) => r.grade).length;
    const packageDone = packageRows.filter((r) => r.subject && r.grade).length;
    const otherDone = electiveRows.filter((r) => r.subject && r.grade).length;

    return (
        <UserLayout activePage="academic">
            <Head title="Kemasukan Keputusan SPM & Pengiraan Merit - UniWise" />

            <div className="max-w-6xl mx-auto space-y-6 pb-20 md:pb-12">
                {/* 1. EDITORIAL ROYAL INDIGO HEADER */}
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

                    <div className="relative z-10 space-y-5">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-2 max-w-2xl">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] bg-white/10 text-amber-300 border border-white/15">
                                    <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                                    <span>Langkah 1 • Potensi Akademik SPM</span>
                                </span>
                                <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight leading-tight text-white">
                                    Keputusan Peperiksaan &amp;{' '}
                                    <span className="italic bg-gradient-to-r from-amber-300 via-amber-400 to-orange-300 bg-clip-text text-transparent pr-1">
                                        Skor Merit
                                    </span>{' '}
                                    SPM
                                </h1>
                                <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
                                    Masukkan gred sebenar atau <strong>percubaan SPM</strong>. Sistem mengira merit UPU
                                    (90% akademik daripada sehingga <strong>8 subjek terbaik</strong>) secara masa nyata.
                                </p>
                            </div>

                            {existingResults.length > 0 && (
                                <Link
                                    href="/riasec"
                                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg shadow-amber-400/20 transition active:scale-95 shrink-0"
                                >
                                    <span>Seterusnya: Ujian IMKS</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            )}
                        </div>

                        {/* Compact 4-Step Live Progress Strip */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-4 border-t border-white/12 text-xs">
                            {[
                                { n: 1, label: 'Aliran Pengajian', done: Boolean(stream), status: stream ? 'Dipilih' : 'Wajib' },
                                { n: 2, label: '4 Subjek Teras', done: universalDone === 4, status: `${universalDone}/4` },
                                { n: 3, label: 'Pakej Aliran', done: packageDone >= 3, status: `${packageDone}/3` },
                                { n: 4, label: 'Subjek Lain', done: otherDone > 0, status: `${otherDone} ditambah` },
                            ].map((step) => (
                                <div
                                    key={step.n}
                                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border backdrop-blur-sm ${
                                        step.done
                                            ? 'bg-emerald-400/15 border-emerald-300/35 text-emerald-100'
                                            : 'bg-white/[0.07] border-white/12 text-indigo-100/85'
                                    }`}
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span
                                            className={`w-5 h-5 rounded-lg text-[10px] font-black flex items-center justify-center shrink-0 ${
                                                step.done
                                                    ? 'bg-emerald-400 text-slate-950'
                                                    : 'bg-white/15 text-amber-300'
                                            }`}
                                        >
                                            {step.done ? <Check className="w-3 h-3" /> : step.n}
                                        </span>
                                        <span className="font-bold truncate">{step.label}</span>
                                    </div>
                                    <span className="font-mono text-[10px] font-bold opacity-85 shrink-0">
                                        {step.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Inline Error & Warning Banners */}
                {inlineError && (
                    <div
                        role="alert"
                        className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold flex items-center gap-3 shadow-xs animate-fade-in"
                    >
                        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
                        <span>{inlineError}</span>
                    </div>
                )}

                {hasDuplicate && (
                    <div
                        role="alert"
                        className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold flex items-center gap-3 shadow-xs animate-fade-in"
                    >
                        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
                        <span>Terdapat subjek berulang dalam senarai. Setiap mata pelajaran mestilah unik.</span>
                    </div>
                )}

                {Object.keys(errors).length > 0 && !hasDuplicate && !inlineError && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold flex items-center gap-3 shadow-xs animate-fade-in">
                        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
                        <span>{Object.values(errors)[0]}</span>
                    </div>
                )}

                {/* 2. BALANCED 2-COLUMN WORKSPACE */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Column: Structured Form Sections (7 Cols) */}
                    <form onSubmit={handlePreSubmit} className="lg:col-span-7 space-y-5">
                        {/* Section 1: Aliran SPM (Stream) */}
                        <section className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-200/85 shadow-xs space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-black flex items-center justify-center shrink-0">
                                        1
                                    </span>
                                    <div>
                                        <label
                                            htmlFor="spm-stream-select"
                                            className="font-display text-sm font-extrabold text-slate-900 tracking-tight block leading-tight"
                                        >
                                            Aliran Pengajian SPM
                                        </label>
                                        <span className="text-[11px] text-slate-500">
                                            Menentukan subjek pakej automatik di bahagian 3.
                                        </span>
                                    </div>
                                </div>
                                <span className="text-[10.5px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200/70 shrink-0">
                                    Wajib
                                </span>
                            </div>

                            <div className="relative">
                                <BookOpen className="w-4 h-4 text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <select
                                    id="spm-stream-select"
                                    value={stream}
                                    onChange={(e) => handleStreamChange(e.target.value)}
                                    required
                                    className="w-full pl-10 pr-10 py-3 rounded-2xl border border-slate-300 bg-slate-50/60 hover:bg-white font-bold text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-500 transition cursor-pointer appearance-none"
                                >
                                    {streams.map((s, idx) => (
                                        <option key={idx} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                        </section>

                        {/* Section 2: 4 Mata Pelajaran Teras (Compact Balanced 2×2 Grid) */}
                        <section className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-200/85 shadow-xs space-y-4">
                            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-black flex items-center justify-center shrink-0">
                                        2
                                    </span>
                                    <div>
                                        <h2 className="font-display text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-1 leading-tight">
                                            <span>Mata Pelajaran Teras (Universal)</span>
                                            <span className="text-rose-500">*</span>
                                        </h2>
                                        <p className="text-[11px] text-slate-500">
                                            4 subjek wajib bagi semua calon SPM.
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 tabular-nums ${
                                        universalDone === 4
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                                    }`}
                                >
                                    {universalDone} / 4 Diisi
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {universalRows.map((row, idx) => {
                                    const isDuplicate = duplicateMap[row.subject] > 1;
                                    return (
                                        <div
                                            key={idx}
                                            className={`p-3.5 rounded-2xl border transition-all space-y-2.5 ${
                                                row.grade
                                                    ? 'bg-slate-50/80 border-slate-200'
                                                    : 'bg-white border-dashed border-slate-300 hover:border-indigo-300'
                                            } ${isDuplicate ? 'ring-2 ring-rose-400 border-rose-300' : ''}`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="w-5 h-5 rounded-md bg-[#18133d] text-amber-300 text-[10px] font-black flex items-center justify-center shrink-0">
                                                        {idx + 1}
                                                    </span>
                                                    <span className="font-display font-bold text-sm text-slate-900 truncate">
                                                        {row.subject}
                                                    </span>
                                                </div>
                                                {row.grade && (
                                                    <span className="font-mono text-[10px] font-bold text-slate-400 shrink-0 tabular-nums">
                                                        {GRADE_POINTS[row.grade]} mt
                                                    </span>
                                                )}
                                            </div>

                                            <div className="relative">
                                                <select
                                                    value={row.grade}
                                                    onChange={(e) =>
                                                        handleUniversalGradeChange(idx, e.target.value)
                                                    }
                                                    required
                                                    aria-label={`Gred ${row.subject}`}
                                                    className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/35 ${getGradeStyle(
                                                        row.grade
                                                    )}`}
                                                >
                                                    <option value="">Pilih Gred</option>
                                                    {grades.map((g) => (
                                                        <option key={g} value={g}>
                                                            Gred {g} ({GRADE_POINTS[g]} mata)
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Section 3: Mata Pelajaran Pakej Terbaik (Auto-populated by Stream) */}
                        <section className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-200/85 shadow-xs space-y-4">
                            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-xl bg-violet-100 text-violet-700 border border-violet-200 text-xs font-black flex items-center justify-center shrink-0">
                                        3
                                    </span>
                                    <div>
                                        <h2 className="font-display text-sm font-extrabold text-slate-900 tracking-tight leading-tight">
                                            Mata Pelajaran Pakej Terbaik
                                        </h2>
                                        <p className="text-[11px] text-slate-500">
                                            Diisi automatik ikut aliran. Tukar jika subjek pakej berbeza.
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 tabular-nums ${
                                        packageDone === 3
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-violet-50 text-violet-700 border-violet-200'
                                    }`}
                                >
                                    {packageDone} / 3 Diisi
                                </span>
                            </div>

                            <div className="space-y-2.5">
                                {packageRows.map((row, idx) => {
                                    const isDuplicate = row.subject && duplicateMap[row.subject] > 1;
                                    return (
                                        <div
                                            key={idx}
                                            className={`flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-2xl border transition-all ${
                                                row.subject && row.grade
                                                    ? 'bg-violet-50/35 border-violet-200/80'
                                                    : 'bg-slate-50/60 border-slate-200'
                                            } ${isDuplicate ? 'ring-2 ring-rose-400 border-rose-300' : ''}`}
                                        >
                                            <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                                <span className="w-6 h-6 rounded-lg bg-violet-600/10 text-violet-700 text-[10px] font-black flex items-center justify-center shrink-0">
                                                    {idx + 1}
                                                </span>
                                                <div className="relative flex-1 min-w-0">
                                                    <select
                                                        value={row.subject}
                                                        onChange={(e) =>
                                                            handlePackageChange(idx, 'subject', e.target.value)
                                                        }
                                                        aria-label={`Subjek pakej ${idx + 1}`}
                                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/35 focus:border-violet-500 transition appearance-none pr-8 cursor-pointer"
                                                    >
                                                        <option value="">-- Pilih Subjek Pakej --</option>
                                                        {(activePackageMeta.options || []).map((opt) => (
                                                            <option key={opt} value={opt}>
                                                                {opt}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                </div>
                                            </div>

                                            <div className="w-full sm:w-44 shrink-0">
                                                <div className="relative">
                                                    <select
                                                        value={row.grade}
                                                        onChange={(e) =>
                                                            handlePackageChange(idx, 'grade', e.target.value)
                                                        }
                                                        aria-label={`Gred subjek pakej ${idx + 1}`}
                                                        className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/35 ${getGradeStyle(
                                                            row.grade
                                                        )}`}
                                                    >
                                                        <option value="">Pilih Gred</option>
                                                        {grades.map((g) => (
                                                            <option key={g} value={g}>
                                                                Gred {g} ({GRADE_POINTS[g]} mata)
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Section 4: Mata Pelajaran Terbaik (Selain Di Atas) */}
                        <section className="bg-white rounded-[26px] p-5 sm:p-6 border border-slate-200/85 shadow-xs space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2.5">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-800 border border-amber-200 text-xs font-black flex items-center justify-center shrink-0">
                                        4
                                    </span>
                                    <div>
                                        <h2 className="font-display text-sm font-extrabold text-slate-900 tracking-tight leading-tight">
                                            Mata Pelajaran Lain (Elektif)
                                        </h2>
                                        <p className="text-[11px] text-slate-500">
                                            Subjek tambahan di luar Teras &amp; Pakej Aliran.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={addElectiveRow}
                                    disabled={electiveRows.length >= 8}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#18133d] hover:bg-indigo-900 text-amber-300 text-xs font-extrabold rounded-xl transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none shrink-0 self-start sm:self-auto cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Tambah Subjek</span>
                                </button>
                            </div>

                            <div className="space-y-2.5">
                                {electiveRows.map((row, idx) => {
                                    const isDuplicate = row.subject && duplicateMap[row.subject] > 1;
                                    const usedAnywhere = [
                                        ...universalRows.map((r) => r.subject),
                                        ...packageRows.map((r) => r.subject),
                                        ...electiveRows.map((r) => r.subject),
                                    ];
                                    return (
                                        <div
                                            key={idx}
                                            className={`flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-2xl border transition-all ${
                                                row.subject && row.grade
                                                    ? 'bg-slate-50/90 border-slate-200'
                                                    : 'bg-white border-slate-200'
                                            } ${isDuplicate ? 'ring-2 ring-rose-400 border-rose-300' : ''}`}
                                        >
                                            <div className="w-full sm:flex-1">
                                                <SubjectPicker
                                                    value={row.subject}
                                                    onChange={(val) =>
                                                        handleElectiveChange(idx, 'subject', val)
                                                    }
                                                    electiveGroups={electiveGroups}
                                                    availableElectives={availableElectives}
                                                    usedSubjects={usedAnywhere}
                                                    placeholder="Pilih mata pelajaran lain..."
                                                />
                                            </div>

                                            <div className="w-full sm:w-44 flex items-center gap-1.5 shrink-0">
                                                <div className="relative flex-1">
                                                    <select
                                                        value={row.grade}
                                                        onChange={(e) =>
                                                            handleElectiveChange(idx, 'grade', e.target.value)
                                                        }
                                                        aria-label={`Gred subjek elektif ${idx + 1}`}
                                                        className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/35 ${getGradeStyle(
                                                            row.grade
                                                        )}`}
                                                    >
                                                        <option value="">Gred</option>
                                                        {grades.map((g) => (
                                                            <option key={g} value={g}>
                                                                Gred {g}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                </div>

                                                {electiveRows.length > 2 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeElectiveRow(idx)}
                                                        title="Padam Subjek"
                                                        className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition shrink-0 cursor-pointer active:scale-95"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                                <Info className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                                <span>
                                    Anda boleh tambah sehingga 8 subjek lain. Sistem memilih 8 skor tertinggi secara automatik.
                                </span>
                            </div>
                        </section>

                        {/* Mobile Submit Button */}
                        <div className="lg:hidden pt-1">
                            <button
                                type="submit"
                                disabled={isSaving || hasDuplicate}
                                className="w-full py-4 px-6 bg-gradient-to-r from-[#18133d] via-indigo-900 to-violet-700 text-white font-display font-extrabold text-sm sm:text-base rounded-2xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                            >
                                <Save className="w-4 h-4 text-amber-300" />
                                <span>Sahkan &amp; Simpan Keputusan SPM</span>
                            </button>
                        </div>
                    </form>

                    {/* Right Column: Balanced Sticky Merit Dashboard (5 Cols) */}
                    <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
                        {/* Live Radial Merit Gauge Card */}
                        <div className="bg-white rounded-[28px] overflow-hidden border border-slate-200/85 shadow-sm">
                            {/* Subtle Royal Indigo Accent Top */}
                            <div
                                className="px-6 pt-6 pb-5 text-center relative"
                                style={{
                                    background:
                                        'linear-gradient(180deg, rgba(237, 233, 254, 0.55) 0%, rgba(255, 255, 255, 1) 100%)',
                                }}
                            >
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-indigo-800 border border-indigo-200/80 text-[11px] font-extrabold shadow-2xs mb-3">
                                    <TrendingUp className="w-3.5 h-3.5 text-violet-600" />
                                    <span>Meter Merit UPU Langsung</span>
                                </div>

                                <div className="relative w-40 h-40 mx-auto my-1 flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r={circleRadius}
                                            stroke="#EDE9FE"
                                            strokeWidth="10"
                                            fill="transparent"
                                        />
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r={circleRadius}
                                            stroke={liveStats.tier.gaugeColor}
                                            strokeWidth="10"
                                            strokeLinecap="round"
                                            fill="transparent"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={strokeDashoffset}
                                            style={{ transition: 'stroke-dashoffset 0.6s ease-out, stroke 0.4s ease' }}
                                        />
                                    </svg>

                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                        <span className="font-display text-4xl font-black text-slate-900 tracking-tight tabular-nums">
                                            {liveStats.estimatedMerit}
                                            <span className="text-lg font-bold text-slate-400">%</span>
                                        </span>
                                        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] font-bold text-slate-400 mt-0.5">
                                            Markah Merit
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-2.5 space-y-2">
                                    <span
                                        className={`inline-block text-xs font-extrabold px-3.5 py-1 rounded-full border shadow-2xs ${liveStats.tier.color}`}
                                    >
                                        {liveStats.tier.label}
                                    </span>
                                    <p className="text-xs text-slate-500 px-3 leading-relaxed">
                                        {liveStats.tier.desc}
                                    </p>
                                </div>
                            </div>

                            {/* Breakdown of 8 Best Calculated Subjects */}
                            <div className="px-6 pb-6 pt-4 border-t border-slate-100 space-y-4">
                                <div>
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2.5">
                                        <span className="flex items-center gap-1.5">
                                            <Award className="w-3.5 h-3.5 text-amber-500" />
                                            <span>Subjek Terbaik Dikira ({liveStats.topSubjects.length}/8)</span>
                                        </span>
                                        <span className="font-mono text-[10px] font-bold uppercase text-slate-400">
                                            Mata KPM
                                        </span>
                                    </div>

                                    {liveStats.topSubjects.length > 0 ? (
                                        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                                            {liveStats.topSubjects.map((sub, sIdx) => (
                                                <div
                                                    key={sIdx}
                                                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50/90 border border-slate-100 text-xs"
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="w-5 h-5 rounded-md bg-white border border-slate-200 text-center font-mono font-bold text-[10px] text-indigo-700 flex items-center justify-center shrink-0">
                                                            {sIdx + 1}
                                                        </span>
                                                        <span className="font-semibold text-slate-800 truncate">
                                                            {sub.subject}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                                                        <span className="font-black text-slate-900">
                                                            {sub.grade}
                                                        </span>
                                                        <span className="font-mono text-[10px] font-semibold text-slate-400 w-10 text-right">
                                                            {sub.points} mt
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                            Pilih gred di sebelah kiri untuk melihat kiraan subjek terbaik.
                                        </p>
                                    )}
                                </div>

                                {/* Desktop Submit Button */}
                                <div className="pt-3 border-t border-slate-100 hidden lg:block space-y-2 text-center">
                                    <button
                                        type="button"
                                        onClick={handlePreSubmit}
                                        disabled={isSaving || hasDuplicate}
                                        className="w-full py-3.5 px-6 bg-gradient-to-r from-[#18133d] via-indigo-900 to-violet-700 hover:brightness-110 active:scale-[0.98] text-white font-display font-extrabold text-sm rounded-2xl shadow-lg shadow-indigo-900/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                                    >
                                        <Save className="w-4 h-4 text-amber-300" />
                                        <span>Simpan Keputusan SPM</span>
                                    </button>
                                    <span className="text-[10.5px] text-slate-400 block">
                                        Boleh dikemaskini pada bila-bila masa.
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Compact Cohesive Guidance Card */}
                        <div
                            className="rounded-[24px] p-5 text-white border border-white/10 shadow-md space-y-2"
                            style={{
                                background:
                                    'radial-gradient(circle at 10% 15%, rgba(124, 58, 237, 0.42), transparent 55%), #18133d',
                            }}
                        >
                            <div className="flex items-center gap-2 text-amber-300 text-xs font-extrabold">
                                <Sparkles className="w-4 h-4 shrink-0" />
                                <span>Tip Pengiraan Merit UPU</span>
                            </div>
                            <p className="text-xs text-indigo-100/85 leading-relaxed">
                                Merit rasmi UPU mengambil <strong>90% akademik</strong> (8 subjek terbaik) +{' '}
                                <strong>10% kokurikulum</strong>. Pastikan subjek teras sekurang-kurangnya gred{' '}
                                <strong>C</strong> untuk memenuhi syarat am kebanyakan program IPTA.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>

            {/* Cohesive Royal Indigo Confirmation Modal */}
            {showConfirmModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
                >
                    <div className="bg-white rounded-[28px] shadow-2xl max-w-md w-full overflow-hidden border border-slate-200/90 animate-scale-up">
                        <div
                            className="p-6 text-center text-white"
                            style={{
                                background:
                                    'radial-gradient(circle at 15% 20%, rgba(124, 58, 237, 0.45), transparent 55%), #18133d',
                            }}
                        >
                            <div className="w-12 h-12 rounded-2xl bg-white/12 border border-white/20 text-amber-300 flex items-center justify-center mx-auto mb-3">
                                <HelpCircle className="w-6 h-6" />
                            </div>
                            <h3 className="font-display text-xl font-extrabold">
                                Sahkan Simpanan Keputusan SPM?
                            </h3>
                            <p className="text-xs text-indigo-100/80 mt-1.5 leading-relaxed">
                                Anggaran merit semasa anda ialah{' '}
                                <strong className="text-amber-300 font-black">{liveStats.estimatedMerit}%</strong>.
                            </p>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-2">
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Aliran Terpilih</span>
                                    <span className="font-bold text-slate-800 truncate max-w-[200px]">{stream}</span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Jumlah Subjek Bergred</span>
                                    <span className="font-bold text-slate-800">{liveStats.totalGraded} Subjek</span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">Tahap Kelayakan</span>
                                    <span className="font-bold text-indigo-700">{liveStats.tier.label}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmModal(false)}
                                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer active:scale-95"
                                >
                                    Kembali Semak
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmSave}
                                    disabled={isSaving}
                                    className="w-full py-3 bg-[#18133d] hover:bg-indigo-900 text-amber-300 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition cursor-pointer active:scale-95 disabled:opacity-50"
                                >
                                    {isSaving ? 'Menyimpan...' : 'Ya, Sahkan'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Skeleton Loading Overlay while Saving SPM Data */}
            {isSaving && (
                <DataUploadOverlay
                    title="Sedang Menyimpan & Mengira Skor Merit..."
                    subtitle="Sistem sedang mengesahkan gred, mengira markah merit akademik secara rasmi, dan menyelaraskan profil IPTA anda."
                    badge="Pengiraan Merit KPM"
                />
            )}
        </UserLayout>
    );
}
