import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

const SHORT_GROUP_LABELS = {
    'Teras Aliran & Nilai': 'Teras',
    'STEM (Sains Tulen, Matematik & Teknologi)': 'STEM',
    'Perniagaan, Perakaunan & Kemanusiaan': 'Perniagaan',
    'Pengajian Islam, KBD & Tahfiz (KBT)': 'Agama & KBD',
    'Bahasa & Kesusasteraan': 'Bahasa',
    'Mata Pelajaran Vokasional (MPV)': 'MPV',
};

export default function SubjectPicker({
    value = '',
    onChange,
    electiveGroups = {},
    availableElectives = [],
    usedSubjects = [],
    placeholder = 'Pilih mata pelajaran elektif...',
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');

    const rootRef = useRef(null);
    const searchRef = useRef(null);

    const groups = useMemo(() => {
        const entries = Object.entries(electiveGroups || {});
        if (entries.length > 0) return entries;
        return [['Mata Pelajaran Elektif', availableElectives || []]];
    }, [electiveGroups, availableElectives]);

    const usedSet = useMemo(
        () => new Set((usedSubjects || []).filter((s) => s && s !== value)),
        [usedSubjects, value]
    );

    const filteredGroups = useMemo(() => {
        const q = query.trim().toLowerCase();
        return groups
            .filter(([groupName]) => activeCategory === 'all' || groupName === activeCategory)
            .map(([groupName, subjects]) => {
                const matched = q
                    ? subjects.filter((sub) => sub.toLowerCase().includes(q))
                    : subjects;
                return [groupName, matched];
            })
            .filter(([, subjects]) => subjects.length > 0);
    }, [groups, activeCategory, query]);

    useEffect(() => {
        if (!open) return undefined;

        const timer = window.setTimeout(() => {
            searchRef.current?.focus();
        }, 20);

        const handleClickOutside = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const handleSelect = (subject) => {
        onChange(subject);
        setOpen(false);
        setQuery('');
    };

    return (
        <div ref={rootRef} className="relative w-full">
            {/* Trigger Button */}
            <div className="relative flex items-center">
                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    aria-expanded={open}
                    aria-haspopup="listbox"
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition shadow-2xs cursor-pointer ${
                        open
                            ? 'border-indigo-500 ring-2 ring-indigo-500/25 bg-white'
                            : value
                            ? 'border-slate-300 bg-white hover:border-indigo-400'
                            : 'border-slate-300 bg-white hover:border-indigo-400'
                    }`}
                >
                    <span
                        className={`truncate ${
                            value ? 'font-bold text-slate-900' : 'font-medium text-slate-400'
                        }`}
                    >
                        {value || placeholder}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                        {value && (
                            <span
                                role="button"
                                tabIndex={0}
                                aria-label="Kosongkan pilihan subjek"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChange('');
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onChange('');
                                    }
                                }}
                                className="p-0.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                                <X className="w-3.5 h-3.5" />
                            </span>
                        )}
                        <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                                open ? 'rotate-180 text-indigo-600' : ''
                            }`}
                        />
                    </div>
                </button>
            </div>

            {/* Searchable Categorized Popover */}
            {open && (
                <div className="absolute left-0 right-0 mt-1.5 z-40 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-scale-up">
                    {/* Search Input */}
                    <div className="p-2.5 border-b border-slate-100 bg-slate-50/70 space-y-2">
                        <div className="relative">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                ref={searchRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Cari subjek... (cth: Fizik, Akaun, Arab)"
                                className="w-full pl-8 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-400"
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                                    aria-label="Kosongkan carian"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Category Quick Filter Pills */}
                        {groups.length > 1 && (
                            <div className="flex flex-wrap items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => setActiveCategory('all')}
                                    className={`px-2 py-1 rounded-lg text-[10.5px] font-bold transition cursor-pointer ${
                                        activeCategory === 'all'
                                            ? 'bg-[#18133d] text-amber-300'
                                            : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    Semua
                                </button>
                                {groups.map(([groupName]) => {
                                    const active = activeCategory === groupName;
                                    const shortLabel = SHORT_GROUP_LABELS[groupName] || groupName;
                                    return (
                                        <button
                                            key={groupName}
                                            type="button"
                                            onClick={() =>
                                                setActiveCategory(active ? 'all' : groupName)
                                            }
                                            className={`px-2 py-1 rounded-lg text-[10.5px] font-bold transition cursor-pointer ${
                                                active
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                                            }`}
                                        >
                                            {shortLabel}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Scrollable Grouped Options */}
                    <div role="listbox" className="max-h-64 overflow-y-auto p-1.5 space-y-2">
                        {filteredGroups.length > 0 ? (
                            filteredGroups.map(([groupName, subjects]) => (
                                <div key={groupName}>
                                    <div className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700/80 bg-indigo-50/70 rounded-lg mb-1 sticky top-0 backdrop-blur-xs">
                                        {groupName}
                                    </div>
                                    <div className="space-y-0.5">
                                        {subjects.map((sub) => {
                                            const isSelected = sub === value;
                                            const isAlreadyUsed = usedSet.has(sub);
                                            return (
                                                <button
                                                    key={sub}
                                                    type="button"
                                                    disabled={isAlreadyUsed}
                                                    role="option"
                                                    aria-selected={isSelected}
                                                    onClick={() => handleSelect(sub)}
                                                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition ${
                                                        isSelected
                                                            ? 'bg-indigo-600 text-white font-bold'
                                                            : isAlreadyUsed
                                                            ? 'text-slate-300 cursor-not-allowed'
                                                            : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-900 font-medium cursor-pointer'
                                                    }`}
                                                >
                                                    <span className="truncate">{sub}</span>
                                                    {isSelected ? (
                                                        <Check className="w-3.5 h-3.5 shrink-0" />
                                                    ) : isAlreadyUsed ? (
                                                        <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                                                            Dipilih
                                                        </span>
                                                    ) : null}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-6 px-4 text-center text-xs text-slate-400">
                                Tiada subjek sepadan dengan &ldquo;{query}&rdquo;.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
