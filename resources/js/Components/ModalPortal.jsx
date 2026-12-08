import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders modal overlays into document.body so ancestor transforms or overflow
 * containers cannot trap fixed positioning, and handles Escape/scroll-lock uniformly.
 */
export default function ModalPortal({ open, onClose, ariaLabel, children }) {
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onCloseRef.current?.();
            }
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    if (!open || typeof document === 'undefined') return null;

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onCloseRef.current?.();
                }
            }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
            {children}
        </div>,
        document.body
    );
}
