import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';

/**
 * Accessible click-to-toggle (and desktop hover-friendly) micro-help tooltip.
 * Works reliably on both mobile touchscreens and desktop browsers.
 */
export default function InfoTooltip({
    title,
    children,
    align = 'left',
    dark = false,
    ariaLabel = 'Maklumat lanjut',
}) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        const handleOutsideClick = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        const handleEscape = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [open]);

    const positionClass =
        align === 'right'
            ? 'right-0'
            : align === 'center'
            ? 'left-1/2 -translate-x-1/2'
            : 'left-0';

    return (
        <span ref={wrapperRef} className="relative inline-flex items-center align-middle">
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen((prev) => !prev);
                }}
                aria-label={ariaLabel}
                aria-expanded={open}
                className={`inline-flex items-center justify-center rounded-full p-0.5 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                    dark
                        ? 'text-amber-300/90 hover:text-amber-200 hover:bg-white/10'
                        : 'text-slate-400 hover:text-sky-600 hover:bg-sky-50'
                }`}
            >
                <HelpCircle className="w-3.5 h-3.5" />
            </button>

            {open && (
                <div
                    role="tooltip"
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute top-full mt-2 z-50 w-72 max-w-[85vw] p-3.5 rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 shadow-2xl text-left font-normal normal-case tracking-normal animate-fade-in ${positionClass}`}
                >
                    <div className="flex items-start justify-between gap-2 mb-1">
                        {title && (
                            <span className="text-xs font-extrabold text-amber-300 leading-snug">
                                {title}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="text-slate-400 hover:text-white p-0.5 rounded-lg cursor-pointer shrink-0 ml-auto"
                            aria-label="Tutup petua"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <div className="text-[11px] leading-relaxed text-slate-200 space-y-1.5">
                        {children}
                    </div>
                </div>
            )}
        </span>
    );
}
