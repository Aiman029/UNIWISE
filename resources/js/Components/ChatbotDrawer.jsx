import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import {
    X,
    Send,
    Sparkles,
    RotateCcw,
    ArrowUpRight,
    ShieldCheck,
    Loader2,
    Bot,
    User as UserIcon,
} from 'lucide-react';
import { RIASEC_META } from '@/Utils/riasec';

const STARTER_PROMPTS = [
    'Apa kod RIASEC & merit SPM saya?',
    'Cadangkan program sesuai dengan profil saya',
    'Apa syarat untuk kod UPU UA4222001?',
    'Bagaimana merit SPM dikira?',
];

const CHANCE_BADGE_MAP = {
    tinggi: { label: 'Peluang Tinggi', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    sederhana: { label: 'Berdaya Saing', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    sasaran: { label: 'Sasaran', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
    temuduga: { label: 'Temuduga', cls: 'bg-purple-50 text-purple-800 border-purple-200' },
    terbuka: { label: 'Syarat Asas', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
};

const WELCOME_MESSAGE = {
    id: 'welcome',
    role: 'assistant',
    content:
        'Hai! Saya Pembantu Kerjaya UniWise. Saya boleh semak merit SPM & kod RIASEC anda, cari program IPTA/TVET tepat dari pangkalan data, dan buat simulasi "what-if" tanpa menyimpan rekod perbualan ini.',
    programmeCards: [],
    followUpChips: STARTER_PROMPTS,
    sources: [],
    mode: 'system',
};

export default function ChatbotDrawer({ open, onClose }) {
    const [messages, setMessages] = useState([WELCOME_MESSAGE]);
    const [input, setInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState(null);
    const [status, setStatus] = useState({ checked: false, available: false, model: 'uniwise-assistant' });
    const scrollRef = useRef(null);
    const inputRef = useRef(null);

    // Lock body scroll & close on Escape (matching HelpGuideDrawer)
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

        const focusTimer = setTimeout(() => inputRef.current?.focus(), 80);

        return () => {
            clearTimeout(focusTimer);
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    // Check Ollama status lazily when drawer opens
    useEffect(() => {
        if (!open || status.checked) return;

        let cancelled = false;
        axios
            .get('/chatbot/status')
            .then((res) => {
                if (!cancelled) {
                    setStatus({
                        checked: true,
                        available: Boolean(res.data?.available),
                        model: res.data?.model || 'uniwise-assistant',
                    });
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setStatus({ checked: true, available: false, model: 'uniwise-assistant' });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [open, status.checked]);

    // Auto-scroll to latest message
    useEffect(() => {
        if (!open || !scrollRef.current) return;
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages, isSending, open]);

    if (!open || typeof document === 'undefined') return null;

    const handleReset = () => {
        setMessages([WELCOME_MESSAGE]);
        setError(null);
        setInput('');
        inputRef.current?.focus();
    };

    const sendMessage = async (rawText) => {
        const text = (rawText ?? input).trim();
        if (!text || isSending || text.length < 2) return;

        const userMsg = {
            id: `u-${Date.now()}`,
            role: 'user',
            content: text,
        };

        const historyPayload = messages
            .filter((m) => m.id !== 'welcome' && (m.role === 'user' || m.role === 'assistant'))
            .slice(-10)
            .map((m) => ({
                role: m.role,
                content: String(m.content || '').slice(0, 1200),
            }));

        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setError(null);
        setIsSending(true);

        try {
            const { data } = await axios.post('/chatbot/message', {
                message: text.slice(0, 500),
                history: historyPayload,
            });

            const assistantMsg = {
                id: `a-${Date.now()}`,
                role: 'assistant',
                content: data?.reply || 'Maaf, tiada jawapan diterima.',
                programmeCards: Array.isArray(data?.programmeCards) ? data.programmeCards : [],
                followUpChips: Array.isArray(data?.followUpChips) ? data.followUpChips : [],
                sources: Array.isArray(data?.sources) ? data.sources : [],
                usedTools: Array.isArray(data?.usedTools) ? data.usedTools : [],
                mode: data?.mode || 'fallback',
                disclaimer: data?.disclaimer || null,
            };

            setMessages((prev) => [...prev, assistantMsg]);
            if (data?.mode === 'ollama') {
                setStatus((prev) => ({ ...prev, checked: true, available: true }));
            }
        } catch (err) {
            const statusCode = err?.response?.status;
            const friendly =
                statusCode === 429
                    ? 'Anda telah menghantar terlalu banyak mesej sebentar tadi. Sila tunggu beberapa saat.'
                    : err?.response?.data?.message || 'Tidak dapat menyambung ke pelayan buat masa ini. Sila cuba lagi.';
            setError(friendly);
        } finally {
            setIsSending(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage(input);
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[100] overflow-hidden overscroll-none"
            role="dialog"
            aria-modal="true"
            aria-label="Pembantu Kerjaya AI UniWise"
        >
            {/* Backdrop */}
            <div
                onClick={onClose}
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] animate-fade-in"
                aria-hidden="true"
            />

            {/* Slide-Over Panel */}
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-fade-in">
                {/* Header */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-[#18133d] via-indigo-950 to-violet-900 text-white flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                            <Sparkles className="w-5 h-5 text-amber-300" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-sm font-black tracking-tight truncate">
                                Pembantu Kerjaya AI
                            </h2>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-purple-200">
                                <span
                                    className={`w-2 h-2 rounded-full shrink-0 ${
                                        status.available ? 'bg-emerald-400' : 'bg-amber-300'
                                    }`}
                                />
                                <span className="truncate">
                                    {status.available
                                        ? `Ollama Aktif (${status.model})`
                                        : 'Mod Sandaran Data Tempatan'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={handleReset}
                            title="Mula perbualan baharu"
                            aria-label="Mula perbualan baharu"
                            className="p-2 rounded-xl text-purple-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
                        >
                            <RotateCcw className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            title="Tutup"
                            aria-label="Tutup pembantu kerjaya"
                            className="p-2 rounded-xl text-purple-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Messages List */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#faf8ff]"
                >
                    {messages.map((msg) => {
                        const isUser = msg.role === 'user';
                        return (
                            <div
                                key={msg.id}
                                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                            >
                                <div className={`flex items-start gap-2 max-w-[92%] ${isUser ? 'flex-row-reverse' : ''}`}>
                                    <div
                                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                            isUser
                                                ? 'bg-violet-600 text-white'
                                                : 'bg-[#18133d] text-amber-300'
                                        }`}
                                    >
                                        {isUser ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                                    </div>

                                    <div
                                        className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words shadow-2xs ${
                                            isUser
                                                ? 'bg-violet-600 text-white rounded-tr-sm font-medium'
                                                : 'bg-white text-slate-800 border border-purple-100 rounded-tl-sm'
                                        }`}
                                    >
                                        {msg.content}
                                    </div>
                                </div>

                                {/* Mode badge for fallback replies */}
                                {!isUser && msg.mode === 'fallback' && (
                                    <div className="mt-1 ml-9 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                        <span>Mod Sandaran Pangkalan Data</span>
                                    </div>
                                )}

                                {/* Structured verified programme cards directly from MySQL */}
                                {!isUser && Array.isArray(msg.programmeCards) && msg.programmeCards.length > 0 && (
                                    <div className="mt-2.5 ml-9 w-[calc(100%-2.25rem)] space-y-2">
                                        {msg.programmeCards.map((card) => {
                                            const chance = CHANCE_BADGE_MAP[card.chance_status] || null;
                                            return (
                                                <div
                                                    key={`${msg.id}-${card.id}`}
                                                    className="bg-white border border-purple-100 rounded-2xl p-3 shadow-2xs hover:border-violet-300 transition"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <div className="text-[10px] font-black text-violet-700 tracking-wide">
                                                                {card.code || 'UPU'} &bull; {card.level}
                                                            </div>
                                                            <div className="text-xs font-extrabold text-slate-900 leading-snug mt-0.5">
                                                                {card.name}
                                                            </div>
                                                            <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                                                                {card.institution}
                                                            </div>
                                                        </div>
                                                        <Link
                                                            href={`/programmes/${card.id}`}
                                                            onClick={onClose}
                                                            className="shrink-0 p-1.5 rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-100 transition"
                                                            title="Lihat butiran program"
                                                        >
                                                            <ArrowUpRight className="w-3.5 h-3.5" />
                                                        </Link>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                                            {card.merit !== null && card.merit !== undefined
                                                                ? `Merit: ${Number(card.merit).toFixed(2)}%`
                                                                : 'Merit: Belum direkodkan'}
                                                        </span>
                                                        {chance && (
                                                            <span
                                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${chance.cls}`}
                                                            >
                                                                {chance.label}
                                                            </span>
                                                        )}
                                                        {Array.isArray(card.riasec_types) &&
                                                            card.riasec_types.slice(0, 3).map((trait) => {
                                                                const meta = RIASEC_META[trait];
                                                                return (
                                                                    <span
                                                                        key={trait}
                                                                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
                                                                            meta?.badgeClass || 'bg-slate-50 text-slate-600 border-slate-200'
                                                                        }`}
                                                                    >
                                                                        {meta?.code || trait.slice(0, 1)}
                                                                    </span>
                                                                );
                                                            })}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Follow-up suggestion chips */}
                                {!isUser && Array.isArray(msg.followUpChips) && msg.followUpChips.length > 0 && msg.id === messages[messages.length - 1]?.id && (
                                    <div className="mt-2.5 ml-9 flex flex-wrap gap-1.5">
                                        {msg.followUpChips.map((chip) => (
                                            <button
                                                key={chip}
                                                type="button"
                                                disabled={isSending}
                                                onClick={() => sendMessage(chip)}
                                                className="text-[11px] font-bold text-violet-800 bg-white hover:bg-violet-50 border border-violet-200 rounded-full px-3 py-1 transition active:scale-95 cursor-pointer disabled:opacity-50 text-left"
                                            >
                                                {chip}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {isSending && (
                        <div className="flex items-start gap-2">
                            <div className="w-7 h-7 rounded-xl bg-[#18133d] text-amber-300 flex items-center justify-center shrink-0">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            </div>
                            <div className="bg-white border border-purple-100 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-slate-500 font-medium shadow-2xs">
                                Menyemak pangkalan data &amp; menyusun jawapan...
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                            {error}
                        </div>
                    )}
                </div>

                {/* Input Footer */}
                <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
                    <form onSubmit={handleSubmit} className="flex items-center gap-2">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            maxLength={500}
                            placeholder="Tanya tentang merit, RIASEC atau program IPTA..."
                            className="flex-1 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition"
                            disabled={isSending}
                        />
                        <button
                            type="submit"
                            disabled={isSending || input.trim().length < 2}
                            aria-label="Hantar mesej"
                            className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition active:scale-95 cursor-pointer disabled:cursor-not-allowed shrink-0"
                        >
                            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                    </form>

                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                            Sesi perbualan tidak disimpan. Cadangan panduan sahaja — bukan keputusan rasmi UPUOnline.
                        </span>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
