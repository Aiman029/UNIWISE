import React, { useState, useEffect, useRef, useCallback } from 'react';
import { router } from '@inertiajs/react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const AUTO_DISMISS_MS = 4000;

/**
 * Floating glossy toast notification for Laravel/Inertia flash messages.
 * Hooks into Inertia router 'success' events so consecutive identical messages
 * (e.g. deactivating multiple accounts in a row) always trigger a fresh toast.
 */
export default function FlashToast({ flash }) {
    const [activeToast, setActiveToast] = useState(null);
    const [isClosing, setIsClosing] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    const remainingRef = useRef(AUTO_DISMISS_MS);
    const startedAtRef = useRef(0);
    const timerRef = useRef(null);
    const exitTimerRef = useRef(null);
    const seqRef = useRef(0);

    const clearTimers = useCallback(() => {
        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        if (exitTimerRef.current) {
            window.clearTimeout(exitTimerRef.current);
            exitTimerRef.current = null;
        }
    }, []);

    const triggerDismiss = useCallback(() => {
        clearTimers();
        setIsClosing(true);
        exitTimerRef.current = window.setTimeout(() => {
            setActiveToast(null);
            setIsClosing(false);
        }, 220);
    }, [clearTimers]);

    const startCountdown = useCallback(
        (duration) => {
            clearTimers();
            startedAtRef.current = Date.now();
            timerRef.current = window.setTimeout(() => {
                triggerDismiss();
            }, duration);
        },
        [clearTimers, triggerDismiss]
    );

    const showToastFromFlash = useCallback(
        (flashData) => {
            const message = flashData?.success || flashData?.error;
            if (!message) {
                return;
            }

            const type = flashData?.error ? 'error' : 'success';
            seqRef.current += 1;
            remainingRef.current = AUTO_DISMISS_MS;
            setIsClosing(false);
            setIsPaused(false);
            setActiveToast({
                key: `${type}-${seqRef.current}-${Date.now()}`,
                type,
                message,
            });

            startCountdown(AUTO_DISMISS_MS);
        },
        [startCountdown]
    );

    // Show initial flash message on full page load / redirect mount
    useEffect(() => {
        showToastFromFlash(flash);
        return () => clearTimers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Listen to every Inertia response so consecutive identical flash messages always re-trigger
    useEffect(() => {
        const unbindSuccess = router.on('success', (event) => {
            const nextFlash = event?.detail?.page?.props?.flash;
            if (nextFlash?.success || nextFlash?.error) {
                showToastFromFlash(nextFlash);
            }
        });

        return () => {
            unbindSuccess();
            clearTimers();
        };
    }, [showToastFromFlash, clearTimers]);

    const handleMouseEnter = () => {
        if (!activeToast || isClosing) return;
        setIsPaused(true);
        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(400, remainingRef.current - elapsed);
    };

    const handleMouseLeave = () => {
        if (!activeToast || isClosing) return;
        setIsPaused(false);
        startCountdown(remainingRef.current);
    };

    if (!activeToast) {
        return null;
    }

    const isError = activeToast.type === 'error';

    return (
        <div
            key={activeToast.key}
            role="status"
            aria-live="polite"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`fixed top-16 sm:top-20 right-4 sm:right-6 z-50 w-[calc(100%-32px)] max-w-sm rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl border overflow-hidden transition-all duration-200 ${
                isError
                    ? 'border-rose-200 shadow-rose-900/15'
                    : 'border-emerald-200 shadow-emerald-900/15'
            } ${
                isClosing
                    ? 'opacity-0 translate-y-2 scale-95'
                    : 'opacity-100 translate-y-0 scale-100 animate-fade-in'
            }`}
        >
            <div className="p-3.5 sm:p-4 flex items-start gap-3">
                <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                        isError
                            ? 'bg-rose-500 text-white'
                            : 'bg-emerald-500 text-white'
                    }`}
                >
                    {isError ? (
                        <AlertCircle className="w-5 h-5" />
                    ) : (
                        <CheckCircle2 className="w-5 h-5" />
                    )}
                </div>

                <div className="flex-1 min-w-0 pt-0.5">
                    <span
                        className={`block text-[10px] font-black uppercase tracking-wider ${
                            isError ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                    >
                        {isError ? 'Perhatian' : 'Berjaya'}
                    </span>
                    <p className="text-xs sm:text-[13px] font-bold text-slate-800 leading-snug mt-0.5">
                        {activeToast.message}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={triggerDismiss}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
                    aria-label="Tutup notifikasi"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Auto-dismiss progress bar */}
            <div className="h-1 w-full bg-slate-100 overflow-hidden">
                <div
                    className={`h-full ${
                        isError ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{
                        animation: `flashToastShrink ${AUTO_DISMISS_MS}ms linear forwards`,
                        animationPlayState: isPaused ? 'paused' : 'running',
                    }}
                />
            </div>
        </div>
    );
}
