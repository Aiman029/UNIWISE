import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import {
    ChevronLeft,
    ChevronRight,
    Sparkles,
    Keyboard,
    Wrench,
    Search,
    Palette,
    HeartHandshake,
    Briefcase,
    FileCheck2,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    Check,
    Save,
    RotateCcw,
} from 'lucide-react';
import { DataUploadOverlay } from '@/Components/Skeleton';

// Holland RIASEC trait configuration with names, icons, descriptions, and emojis
const TRAIT_CONFIG = {
    Realistic: {
        name: 'Realistik',
        code: 'R',
        emoji: '🛠️',
        icon: Wrench,
        desc: 'Kemahiran praktikal, teknikal & fizikal',
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    Investigative: {
        name: 'Investigatif',
        code: 'I',
        emoji: '🔬',
        icon: Search,
        desc: 'Penyelidikan saintifik, analitikal & intelek',
        badge: 'bg-sky-50 text-sky-800 border-sky-200',
    },
    Artistic: {
        name: 'Artistik',
        code: 'A',
        emoji: '🎨',
        icon: Palette,
        desc: 'Kreativiti seni, reka bentuk & imaginasi',
        badge: 'bg-purple-50 text-purple-800 border-purple-200',
    },
    Social: {
        name: 'Sosial',
        code: 'S',
        emoji: '🤝',
        icon: HeartHandshake,
        desc: 'Kerjasama, pendidikan & khidmat masyarakat',
        badge: 'bg-rose-50 text-rose-800 border-rose-200',
    },
    Enterprising: {
        name: 'Keusahawanan',
        code: 'E',
        emoji: '💼',
        icon: Briefcase,
        desc: 'Kepimpinan, pengurusan & perniagaan',
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    Conventional: {
        name: 'Konvensional',
        code: 'C',
        emoji: '📋',
        icon: FileCheck2,
        desc: 'Sistematik, organisasi data & pentadbiran',
        badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    },
};

// Canonical Holland sequence for display grouping
const CATEGORY_ORDER = [
    'Realistic',
    'Investigative',
    'Artistic',
    'Social',
    'Enterprising',
    'Conventional',
];

export default function Quiz({ questions = [] }) {
    const { auth } = usePage().props;
    const draftStorageKey = `uniwise_imks_draft_v1_${auth?.user?.id || 'guest'}`;

    const isImksMode = useMemo(
        () => Array.isArray(questions) && questions.some((q) => q.section || q.cluster_code),
        [questions]
    );

    // Keep official question_number order (1-85 Section A, 86-170 Section B) for IMKS;
    // otherwise sort by canonical RIASEC order for legacy assessments.
    const sortedQuestions = useMemo(() => {
        if (!Array.isArray(questions)) return [];
        if (isImksMode) {
            return [...questions].sort(
                (a, b) => (a.question_number ?? a.id ?? 0) - (b.question_number ?? b.id ?? 0)
            );
        }
        return [...questions].sort((a, b) => {
            const orderA = CATEGORY_ORDER.indexOf(a.category);
            const orderB = CATEGORY_ORDER.indexOf(b.category);
            const rankA = orderA === -1 ? 999 : orderA;
            const rankB = orderB === -1 ? 999 : orderB;
            if (rankA !== rankB) return rankA - rankB;
            return (a.id ?? 0) - (b.id ?? 0);
        });
    }, [questions, isImksMode]);

    const totalQuestions = sortedQuestions.length;

    // Restore saved draft from localStorage if available
    const initialDraft = useMemo(() => {
        if (typeof window === 'undefined' || totalQuestions === 0) {
            return { answers: {}, currentIndex: 0, resumed: false };
        }
        try {
            const raw = window.localStorage.getItem(draftStorageKey);
            if (!raw) return { answers: {}, currentIndex: 0, resumed: false };
            const parsed = JSON.parse(raw);
            const validIds = new Set(sortedQuestions.map((q) => String(q.id)));
            const restoredAnswers = {};
            if (parsed?.answers && typeof parsed.answers === 'object') {
                Object.entries(parsed.answers).forEach(([qId, val]) => {
                    if (validIds.has(String(qId)) && (val === 0 || val === 1)) {
                        restoredAnswers[qId] = val;
                    }
                });
            }
            const answeredKeys = Object.keys(restoredAnswers);
            if (answeredKeys.length === 0) {
                return { answers: {}, currentIndex: 0, resumed: false };
            }
            const firstUnansweredIdx = sortedQuestions.findIndex(
                (q) => restoredAnswers[q.id] === undefined
            );
            const safeIdx =
                firstUnansweredIdx >= 0
                    ? firstUnansweredIdx
                    : Math.min(Math.max(Number(parsed.currentIndex) || 0, 0), totalQuestions - 1);
            return {
                answers: restoredAnswers,
                currentIndex: safeIdx,
                resumed: true,
            };
        } catch {
            return { answers: {}, currentIndex: 0, resumed: false };
        }
    }, [draftStorageKey, sortedQuestions, totalQuestions]);

    const [currentIndex, setCurrentIndex] = useState(initialDraft.currentIndex);
    // Map question_id -> value (1 for YES, 0 for NO)
    const [answers, setAnswers] = useState(initialDraft.answers);
    const [resumedBanner, setResumedBanner] = useState(initialDraft.resumed);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Auto-save draft to localStorage whenever answers or currentIndex change
    useEffect(() => {
        if (typeof window === 'undefined' || isSubmitting) return;
        const count = Object.keys(answers).length;
        if (count === 0) return;
        try {
            window.localStorage.setItem(
                draftStorageKey,
                JSON.stringify({
                    answers,
                    currentIndex,
                    updatedAt: Date.now(),
                })
            );
        } catch {
            // Ignore storage quota errors
        }
    }, [answers, currentIndex, draftStorageKey, isSubmitting]);

    const handleResetDraft = () => {
        try {
            window.localStorage.removeItem(draftStorageKey);
        } catch {
            // Ignore
        }
        setAnswers({});
        setCurrentIndex(0);
        setResumedBanner(false);
        setInlineError('');
        setMilestone(null);
    };

    // Auto-advance & interaction states
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [feedbackVal, setFeedbackVal] = useState(null); // 1 for YES, 0 for NO during the 150ms animation
    const [inlineError, setInlineError] = useState('');
    const [slideDirection, setSlideDirection] = useState('next'); // 'next' or 'prev'
    const [milestone, setMilestone] = useState(null); // active chapter milestone popup
    const milestoneTimerRef = useRef(null);

    // Reduced motion preference detection
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        setPrefersReducedMotion(mediaQuery.matches);
        const handleChange = (e) => setPrefersReducedMotion(e.matches);
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    // Clean up milestone timer on unmount
    useEffect(() => {
        return () => {
            if (milestoneTimerRef.current) {
                clearTimeout(milestoneTimerRef.current);
            }
        };
    }, []);

    const currentQ = sortedQuestions[currentIndex] || {};
    const selectedAnswer = answers[currentQ.id];

    // Trait meta for current question
    const currentTrait = useMemo(() => {
        const cat = currentQ.category;
        return (
            TRAIT_CONFIG[cat] || {
                name: cat || 'Holland Trait',
                code: 'H',
                emoji: '✨',
                icon: Sparkles,
                desc: 'Dimensi Minat Personaliti',
                badge: 'bg-slate-50 text-slate-800 border-slate-200',
            }
        );
    }, [currentQ.category]);

    // Questions in this category for the "Ciri Realistik · 4/10" counter
    const categoryQuestions = useMemo(() => {
        return sortedQuestions.filter((q) => q.category === currentQ.category);
    }, [sortedQuestions, currentQ.category]);

    const indexInCategory = useMemo(() => {
        const idx = categoryQuestions.findIndex((q) => q.id === currentQ.id);
        return idx >= 0 ? idx + 1 : 1;
    }, [categoryQuestions, currentQ.id]);

    const totalInCategory = categoryQuestions.length;

    // Progress metrics
    const progressPercentage = totalQuestions > 0 ? Math.round(((currentIndex + 1) / totalQuestions) * 100) : 0;
    const answeredCount = Object.keys(answers).length;
    const CategoryIcon = currentTrait.icon;

    // Direct submit payload builder
    const executeSubmit = (finalAnswers = answers) => {
        const unanswered = sortedQuestions.filter((q) => finalAnswers[q.id] === undefined);
        if (unanswered.length > 0) {
            setInlineError(`Terdapat ${unanswered.length} soalan yang belum dijawab. Sila lengkapkan semua soalan.`);
            return;
        }

        setIsSubmitting(true);
        try {
            window.localStorage.removeItem(draftStorageKey);
        } catch {
            // Ignore
        }
        const payload = Object.entries(finalAnswers).map(([qId, val]) => ({
            question_id: parseInt(qId, 10),
            value: val,
        }));

        router.post('/riasec/submit', {
            answers: payload,
        });
    };

    // Complete active milestone and advance to next trait question
    const handleDismissMilestone = (targetIndex) => {
        if (milestoneTimerRef.current) {
            clearTimeout(milestoneTimerRef.current);
            milestoneTimerRef.current = null;
        }
        setMilestone(null);
        setSlideDirection('next');
        setCurrentIndex(targetIndex);
        setIsTransitioning(false);
        setFeedbackVal(null);
    };

    // One-tap answer selection with 150ms auto-advance & milestone detection
    const handleSelect = (val) => {
        if (isTransitioning || isSubmitting || milestone) return;

        // Clear error and lock buttons during 150ms to prevent skipping
        setInlineError('');
        setIsTransitioning(true);
        setFeedbackVal(val);

        const updatedAnswers = {
            ...answers,
            [currentQ.id]: val,
        };
        setAnswers(updatedAnswers);

        // Check if transitioning to Bahagian B (IMKS) or next category (legacy)
        const nextIndex = currentIndex + 1;
        const nextQ = sortedQuestions[nextIndex];
        const isEndOfSectionA = isImksMode && nextIndex < totalQuestions && currentQ.section === 'A' && nextQ?.section === 'B';
        const isEndOfCategory = !isImksMode && nextIndex < totalQuestions && nextQ?.category !== currentQ.category;
        const isLastQuestionOverall = nextIndex >= totalQuestions;

        setTimeout(() => {
            if (isEndOfSectionA) {
                setMilestone({
                    title: 'Separuh Jalan Selesai! (Bahagian A Tamat)',
                    subtitle: 'Anda telah melengkapkan 85 item Tema Pekerjaan. Ambil nafas seketika sebelum meneruskan ke Bahagian B.',
                    nextLabel: 'Bahagian B: Nama Pekerjaan (Item 86–170)',
                    emoji: '🎯',
                    nextIndex,
                    manualOnly: true,
                });
            } else if (isEndOfCategory) {
                // Trigger chapter milestone banner for ~2.5 seconds
                const nextTraitConfig = TRAIT_CONFIG[nextQ?.category] || {
                    name: nextQ?.category || 'Seterusnya',
                    emoji: '✨',
                    desc: 'Dimensi Minat Seterusnya',
                };

                setMilestone({
                    title: `Tahniah! Ciri ${currentTrait.name} Selesai.`,
                    subtitle: 'Anda telah melengkapkan semua soalan untuk ciri ini.',
                    nextLabel: `${nextTraitConfig.name} ${nextTraitConfig.emoji}`,
                    emoji: currentTrait.emoji,
                    nextIndex,
                });

                milestoneTimerRef.current = setTimeout(() => {
                    handleDismissMilestone(nextIndex);
                }, 2500);
            } else if (isLastQuestionOverall) {
                // Quiz completed: proceed to submit
                setIsTransitioning(false);
                setFeedbackVal(null);
                executeSubmit(updatedAnswers);
            } else {
                // Advance to next question smoothly
                setSlideDirection('next');
                setCurrentIndex(nextIndex);
                setIsTransitioning(false);
                setFeedbackVal(null);
            }
        }, 150);
    };

    // Return to previous question without altering existing saved answers
    const handlePrevious = () => {
        if (isTransitioning || isSubmitting) return;
        setInlineError('');

        if (milestone) {
            if (milestoneTimerRef.current) {
                clearTimeout(milestoneTimerRef.current);
                milestoneTimerRef.current = null;
            }
            setMilestone(null);
            return;
        }

        if (currentIndex > 0) {
            setSlideDirection('prev');
            setCurrentIndex((prev) => prev - 1);
            setFeedbackVal(null);
        }
    };

    // Manual next navigation fallback
    const handleNext = () => {
        if (isTransitioning || isSubmitting || milestone) return;

        if (selectedAnswer === undefined) {
            setInlineError('Sila pilih YA atau TIDAK untuk meneruskan.');
            return;
        }

        if (currentIndex < totalQuestions - 1) {
            const nextIndex = currentIndex + 1;
            const nextQ = sortedQuestions[nextIndex];
            const isEndOfSectionA = isImksMode && currentQ.section === 'A' && nextQ?.section === 'B';
            const isEndOfCategory = !isImksMode && nextQ?.category !== currentQ.category;

            if (isEndOfSectionA) {
                setMilestone({
                    title: 'Separuh Jalan Selesai! (Bahagian A Tamat)',
                    subtitle: 'Anda telah melengkapkan 85 item Tema Pekerjaan. Ambil nafas seketika sebelum meneruskan ke Bahagian B.',
                    nextLabel: 'Bahagian B: Nama Pekerjaan (Item 86–170)',
                    emoji: '🎯',
                    nextIndex,
                    manualOnly: true,
                });
            } else if (isEndOfCategory) {
                const nextTraitConfig = TRAIT_CONFIG[nextQ?.category] || {
                    name: nextQ?.category || 'Seterusnya',
                    emoji: '✨',
                    desc: 'Dimensi Minat Seterusnya',
                };
                setMilestone({
                    title: `Tahniah! Ciri ${currentTrait.name} Selesai.`,
                    subtitle: 'Anda telah melengkapkan semua soalan untuk ciri ini.',
                    nextLabel: `${nextTraitConfig.name} ${nextTraitConfig.emoji}`,
                    emoji: currentTrait.emoji,
                    nextIndex,
                });
                milestoneTimerRef.current = setTimeout(() => {
                    handleDismissMilestone(nextIndex);
                }, 2500);
            } else {
                setSlideDirection('next');
                setCurrentIndex(nextIndex);
            }
        } else {
            executeSubmit();
        }
    };

    // Keyboard shortcuts (Y/1, T/N/2/0, Enter, ArrowKeys, Backspace)
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Ignore if active inside an input element or while transitioning/submitting
            if (['input', 'textarea', 'select'].includes(e.target.tagName.toLowerCase())) {
                return;
            }
            if (isTransitioning || isSubmitting) return;

            if (milestone) {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    handleDismissMilestone(milestone.nextIndex);
                }
                return;
            }

            if (e.key === 'y' || e.key === 'Y' || e.key === '1') {
                e.preventDefault();
                handleSelect(1);
            } else if (e.key === 't' || e.key === 'T' || e.key === 'n' || e.key === 'N' || e.key === '2' || e.key === '0') {
                e.preventDefault();
                handleSelect(0);
            } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
                if (selectedAnswer !== undefined) {
                    e.preventDefault();
                    handleNext();
                } else {
                    setInlineError('Sila pilih YA atau TIDAK untuk meneruskan.');
                }
            } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
                if (currentIndex > 0) {
                    e.preventDefault();
                    handlePrevious();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, selectedAnswer, currentQ.id, totalQuestions, answers, isTransitioning, isSubmitting, milestone]);

    // Active visual state for YA button
    const isYaActive = feedbackVal === 1 || (feedbackVal === null && selectedAnswer === 1);
    // Active visual state for TIDAK button
    const isTidakActive = feedbackVal === 0 || (feedbackVal === null && selectedAnswer === 0);

    return (
        <UserLayout activePage="riasec">
            <Head title={`Soalan ${currentIndex + 1} - Penilaian RIASEC`} />

            {/* Main Wrapper with pb-28/pb-32 on mobile to guarantee clearance above mobile navigation dock */}
            <div className="max-w-3xl mx-auto py-3 md:py-6 px-3 sm:px-4 pb-28 md:pb-12 space-y-4">
                {/* Resumed Draft Banner */}
                {resumedBanner && (
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 animate-fade-in">
                        <div className="flex items-center gap-2">
                            <Save className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>
                                <strong>Draf ujian disambung</strong> — {answeredCount} daripada {totalQuestions} soalan terdahulu telah dipulihkan.
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleResetDraft}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold transition cursor-pointer"
                            >
                                <RotateCcw className="w-3 h-3" />
                                <span>Mula Semula</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setResumedBanner(false)}
                                className="text-amber-700 hover:text-amber-950 font-bold px-1.5 cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                )}

                {/* Top Status Bar: Trait name, Question counter & Total answered */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-semibold text-slate-500 gap-2 px-1">
                    <div className="flex items-center gap-2">
                        <span className="p-1 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                            <Sparkles className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-display font-bold text-slate-900 tracking-tight">
                            {isImksMode ? 'Inventori Minat Kerjaya Sidek (IMKS 2013)' : 'Inventori Minat Kerjaya Holland (RIASEC)'}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs">
                        {/* Current Section / Progress Pill (scoring keys intentionally withheld) */}
                        <span className="bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-full border border-slate-200/80">
                            {isImksMode
                                ? `Bhg. ${currentQ.section || 'A'} · Item ${currentQ.question_number || currentIndex + 1}/${totalQuestions}`
                                : `Penilaian RIASEC · Item ${currentIndex + 1}/${totalQuestions}`}
                        </span>
                        <span className="text-slate-400 font-medium">
                            Dijawab: <strong className="text-slate-700">{answeredCount}</strong>/{totalQuestions}
                        </span>
                        {answeredCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                <Save className="w-2.5 h-2.5" />
                                <span>Disimpan automatik</span>
                            </span>
                        )}
                        {totalQuestions > answeredCount && (
                            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                                ~{Math.max(1, Math.ceil(((totalQuestions - answeredCount) * 4) / 60))} minit lagi
                            </span>
                        )}
                    </div>
                </div>

                {/* Progress Bar Container */}
                <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden shadow-inner">
                    <div
                        className={`bg-blue-600 h-full rounded-full ${
                            prefersReducedMotion ? '' : 'transition-all duration-300 ease-out'
                        }`}
                        style={{ width: `${progressPercentage}%` }}
                    />
                </div>

                {/* Main Interactive Quiz Card */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200/90 p-6 sm:p-10 md:p-12 text-center min-h-[490px] flex flex-col justify-between relative overflow-hidden transition-all">
                    {/* Chapter Milestone Overlay Banner */}
                    {milestone && (
                        <div
                            role="dialog"
                            aria-live="polite"
                            className={`absolute inset-0 z-30 bg-white/95 backdrop-blur-sm p-6 sm:p-10 flex flex-col items-center justify-center text-center ${
                                prefersReducedMotion ? '' : 'animate-fade-in'
                            }`}
                        >
                            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center text-3xl shadow-sm mb-4">
                                {milestone.emoji}
                            </div>

                            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-200/70 mb-2">
                                Bahagian Selesai
                            </span>

                            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
                                {milestone.title}
                            </h3>

                            <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
                                {milestone.subtitle}{' '}
                                <span className="font-bold text-slate-900 block mt-1">
                                    Seterusnya: {milestone.nextLabel}
                                </span>
                            </p>

                            <button
                                type="button"
                                onClick={() => handleDismissMilestone(milestone.nextIndex)}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-bold shadow-md transition cursor-pointer"
                            >
                                <span>{milestone.manualOnly ? 'Teruskan ke Bahagian B' : 'Teruskan Sekarang'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            {/* Milestone auto-timer bar (only for timed milestones) */}
                            {!milestone.manualOnly && (
                                <div className="w-32 bg-slate-100 h-1 rounded-full overflow-hidden mt-6">
                                    <div
                                        className={`bg-amber-500 h-full rounded-full ${
                                            prefersReducedMotion ? 'w-full' : 'animate-indeterminate'
                                        }`}
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {/* Question Content Container with animated slide effect */}
                    <div
                        key={currentQ.id}
                        className={
                            prefersReducedMotion
                                ? ''
                                : slideDirection === 'next'
                                ? 'animate-fade-in'
                                : 'animate-fade-in'
                        }
                    >
                        {/* Unbiased IMKS Section Badge (does not leak internal RIASEC scoring keys) */}
                        <div className="flex flex-col items-center gap-1.5">
                            <div
                                className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border shadow-2xs ${
                                    isImksMode && currentQ.section === 'B'
                                        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                        : 'bg-sky-50 text-sky-800 border-sky-200'
                                }`}
                            >
                                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                    {isImksMode
                                        ? currentQ.section === 'B'
                                            ? 'Bahagian B: Nama Pekerjaan'
                                            : 'Bahagian A: Tema Pekerjaan'
                                        : 'Penilaian Minat Kerjaya RIASEC'}
                                </span>
                            </div>
                            <span className="text-xs text-slate-500 font-medium">
                                {isImksMode
                                    ? 'Inventori Minat Kerjaya Sidek (IMKS 2013) • Jawab mengikut minat sebenar anda'
                                    : 'Jawab dengan jujur mengikut kecenderungan aktiviti harian anda'}
                            </span>
                        </div>

                        {/* Question Text */}
                        <div className="my-6 md:my-10 max-w-xl mx-auto">
                            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-2.5">
                                Soalan {currentIndex + 1} daripada {totalQuestions}
                            </span>
                            <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 leading-snug tracking-tight">
                                "{currentQ.question_text}"
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-3 font-normal">
                                {isImksMode && currentQ.section === 'B'
                                    ? 'Adakah anda BERMINAT (Y) atau TIDAK BERMINAT (T) dengan nama pekerjaan ini?'
                                    : isImksMode
                                    ? 'Adakah anda SUKA (Y) atau TIDAK SUKA (T) dengan tema pekerjaan ini?'
                                    : 'Adakah aktiviti ini menarik minat anda? Pilih jawapan yang paling mencerminkan diri anda.'}
                            </p>
                        </div>
                    </div>

                    {/* Response Area: Inline Error, Large YA & TIDAK Buttons positioned for thumbs */}
                    <div className="w-full max-w-md mx-auto space-y-3.5 my-2">
                        {/* Inline Error Message replacing alert() */}
                        {inlineError && (
                            <div
                                role="alert"
                                className="w-full px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-center gap-2 animate-fade-in"
                            >
                                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                                <span>{inlineError}</span>
                            </div>
                        )}

                        {/* Large Full-Width YA Button */}
                        <button
                            type="button"
                            onClick={() => handleSelect(1)}
                            disabled={isTransitioning || isSubmitting}
                            aria-label="Pilih Ya untuk soalan ini"
                            className={`w-full py-4 px-6 text-base font-extrabold rounded-2xl transition-all duration-150 flex items-center justify-between cursor-pointer active:scale-[0.98] disabled:cursor-not-allowed ${
                                isYaActive
                                    ? `bg-emerald-600 text-white border-2 border-emerald-600 shadow-md ring-4 ring-emerald-100 ${
                                          feedbackVal === 1 && !prefersReducedMotion ? 'motion-safe:animate-pulse' : ''
                                      }`
                                    : 'border-2 border-slate-200 bg-white hover:bg-emerald-50/50 text-slate-800 hover:border-emerald-400'
                            }`}
                        >
                            <span className="w-7 text-left">
                                {isYaActive ? (
                                    <Check className="w-5 h-5 text-white stroke-[3]" />
                                ) : (
                                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                                )}
                            </span>
                            <span className="flex-1 text-center font-display tracking-wide text-base sm:text-lg">
                                YA
                            </span>
                            <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${
                                    isYaActive
                                        ? 'bg-white/20 text-white border-white/20'
                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                            >
                                Y / 1
                            </span>
                        </button>

                        {/* Large Full-Width TIDAK Button */}
                        <button
                            type="button"
                            onClick={() => handleSelect(0)}
                            disabled={isTransitioning || isSubmitting}
                            aria-label="Pilih Tidak untuk soalan ini"
                            className={`w-full py-4 px-6 text-base font-extrabold rounded-2xl transition-all duration-150 flex items-center justify-between cursor-pointer active:scale-[0.98] disabled:cursor-not-allowed ${
                                isTidakActive
                                    ? 'bg-slate-900 text-white border-2 border-slate-900 shadow-md ring-4 ring-slate-200'
                                    : 'border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-800 hover:border-slate-300'
                            }`}
                        >
                            <span className="w-7 text-left">
                                {isTidakActive ? (
                                    <Check className="w-5 h-5 text-white stroke-[3]" />
                                ) : (
                                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                                )}
                            </span>
                            <span className="flex-1 text-center font-display tracking-wide text-base sm:text-lg">
                                TIDAK
                            </span>
                            <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${
                                    isTidakActive
                                        ? 'bg-white/20 text-white border-white/20'
                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                            >
                                T / N / 2
                            </span>
                        </button>

                        {/* Keyboard Hint */}
                        <div className="hidden sm:flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
                            <Keyboard className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                                Petua: Tekan <strong>Y</strong> (Ya) atau <strong>T</strong> / <strong>N</strong> (Tidak) untuk auto-mara.
                            </span>
                        </div>
                    </div>

                    {/* Bottom Controls: Kembali (Back) & Seterusnya / Submit Buttons */}
                    <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between max-w-md mx-auto w-full gap-3">
                        {/* Dedicated Kembali (Back) Button */}
                        <button
                            type="button"
                            onClick={handlePrevious}
                            disabled={currentIndex === 0 || isTransitioning || isSubmitting}
                            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none cursor-pointer shadow-2xs"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Kembali</span>
                        </button>

                        {/* Forward / Submit Fallback */}
                        <button
                            type="button"
                            onClick={handleNext}
                            disabled={isSubmitting || selectedAnswer === undefined || isTransitioning}
                            className={`inline-flex items-center gap-1.5 px-5 sm:px-6 py-2.5 rounded-xl text-xs font-bold shadow-sm transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                                currentIndex === totalQuestions - 1
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                        >
                            <span>
                                {currentIndex === totalQuestions - 1
                                    ? isSubmitting
                                        ? 'Menghantar...'
                                        : 'Hantar Jawapan'
                                    : 'Seterusnya'}
                            </span>
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Submission Loading Overlay */}
            {isSubmitting && (
                <DataUploadOverlay
                    title="Menganalisis Jawapan RIASEC & Memadankan IPTA..."
                    subtitle="Sistem sedang mengira skor Holland 6 dimensi personaliti, menilai merit SPM anda, dan menjana padanan kursus universiti yang tepat."
                    badge="Enjin Analisis Personaliti"
                />
            )}
        </UserLayout>
    );
}
