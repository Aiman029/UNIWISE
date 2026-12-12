import { useState, useEffect, useCallback } from 'react';
import { formatCourseTitle, resolveInstitutionMeta } from '@/Utils/institutions';

const MAX_UPU_CHOICES = 12;
const SYNC_EVENT = 'uniwise:upu-shortlist-updated';

function getStorageKey(userId) {
    return `uniwise_upu_shortlist_v1_${userId || 'guest'}`;
}

function readShortlist(userId) {
    if (typeof window === 'undefined') return [];
    try {
        const raw = window.localStorage.getItem(getStorageKey(userId));
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeShortlist(userId, items) {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(getStorageKey(userId), JSON.stringify(items));
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { userId } }));
    } catch {
        // Ignore storage quota restrictions
    }
}

export function serializeShortlistItem(prog) {
    const meta = resolveInstitutionMeta(prog.institution);
    return {
        id: prog.id,
        code: prog.code || 'IPTA',
        name: prog.name,
        displayTitle: prog.displayTitle || formatCourseTitle(prog.name),
        institution: prog.institution,
        uniCode: prog.uniCode || meta?.code || 'IPTA',
        uniLogo: prog.uniLogo || meta?.logo || null,
        level: prog.level,
        merit: prog.merit ?? null,
        notes: prog.notes ?? null,
    };
}

/**
 * Persistent UPU 1–12 Choice Shortlist hook synced across Directory, RIASEC Results & Dashboard.
 */
export function useUpuShortlist(userId) {
    const [items, setItems] = useState(() => readShortlist(userId));

    useEffect(() => {
        setItems(readShortlist(userId));
    }, [userId]);

    useEffect(() => {
        const handleSync = () => {
            setItems(readShortlist(userId));
        };
        window.addEventListener(SYNC_EVENT, handleSync);
        window.addEventListener('storage', handleSync);
        return () => {
            window.removeEventListener(SYNC_EVENT, handleSync);
            window.removeEventListener('storage', handleSync);
        };
    }, [userId]);

    const isSaved = useCallback(
        (progId) => items.some((item) => item.id === progId),
        [items]
    );

    const toggleItem = useCallback(
        (prog) => {
            const current = readShortlist(userId);
            const exists = current.some((item) => item.id === prog.id);
            if (exists) {
                const next = current.filter((item) => item.id !== prog.id);
                writeShortlist(userId, next);
                setItems(next);
                return { action: 'removed', count: next.length };
            }
            if (current.length >= MAX_UPU_CHOICES) {
                return { action: 'limit', max: MAX_UPU_CHOICES, count: current.length };
            }
            const next = [...current, serializeShortlistItem(prog)];
            writeShortlist(userId, next);
            setItems(next);
            return { action: 'added', count: next.length };
        },
        [userId]
    );

    const moveItem = useCallback(
        (index, direction) => {
            const current = [...readShortlist(userId)];
            const targetIndex = index + direction;
            if (targetIndex < 0 || targetIndex >= current.length) return;
            const [moved] = current.splice(index, 1);
            current.splice(targetIndex, 0, moved);
            writeShortlist(userId, current);
            setItems(current);
        },
        [userId]
    );

    const removeItem = useCallback(
        (progId) => {
            const next = readShortlist(userId).filter((item) => item.id !== progId);
            writeShortlist(userId, next);
            setItems(next);
        },
        [userId]
    );

    const clearAll = useCallback(() => {
        writeShortlist(userId, []);
        setItems([]);
    }, [userId]);

    const formatSlipText = useCallback(
        (meritScore = null) => {
            if (items.length === 0) return '';
            const header = [
                'SENARAI SIMULASI PILIHAN UPU — UNIWISE',
                meritScore ? `Skor Merit SPM: ${meritScore}%` : null,
                '--------------------------------------------------',
            ]
                .filter(Boolean)
                .join('\n');

            const lines = items.map((item, idx) => {
                const meritStr =
                    item.merit && Number(item.merit) > 0
                        ? `Merit UPU: ${Number(item.merit).toFixed(2)}%`
                        : 'Temu Duga / Syarat Asas';
                return `Pilihan ${idx + 1}: [${item.code}] ${item.displayTitle} — ${item.uniCode} (${meritStr})`;
            });

            return `${header}\n${lines.join('\n')}`;
        },
        [items]
    );

    return {
        shortlist: items,
        maxChoices: MAX_UPU_CHOICES,
        isSaved,
        toggleItem,
        moveItem,
        removeItem,
        clearAll,
        formatSlipText,
    };
}
