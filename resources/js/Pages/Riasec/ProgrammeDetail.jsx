import React from 'react';
import { Head, Link } from '@inertiajs/react';
import UserLayout from '@/Layouts/UserLayout';
import RiasecBadges from '@/Components/RiasecBadges';
import {
    resolveInstitutionMeta,
    formatCourseTitle,
    cleanRequirementText,
    getEstimatedDuration,
} from '@/Utils/institutions';
import { School, FileText, ArrowLeft, Clock } from 'lucide-react';

export default function ProgrammeDetail({ programme }) {
    const uniMeta = resolveInstitutionMeta(programme.institution);
    const displayTitle = formatCourseTitle(programme.name);

    return (
        <UserLayout activePage="riasec">
            <Head title={`${displayTitle} - UniWise`} />

            <div className="max-w-3xl mx-auto py-4">
                <div className="mb-6">
                    <Link
                        href="/directory"
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 hover:text-indigo-900"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Direktori</span>
                    </Link>
                </div>

                <div className="glossy-dark-stage text-white rounded-3xl p-8 md:p-10 overflow-hidden">
                    <div className="relative z-10 flex items-start gap-4 mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-white p-2 flex items-center justify-center shadow-lg shrink-0">
                            {uniMeta?.logo ? (
                                <img
                                    src={uniMeta.logo}
                                    alt={programme.institution}
                                    className="max-w-full max-h-full object-contain"
                                />
                            ) : (
                                <School className="w-8 h-8 text-indigo-600" />
                            )}
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                {programme.code && (
                                    <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-black bg-amber-400 text-slate-950">
                                        {programme.code}
                                    </span>
                                )}
                                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                                    {programme.institution} &bull; {programme.level}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-200 bg-white/10 px-2 py-0.5 rounded-md">
                                    <Clock className="w-3 h-3" />
                                    {getEstimatedDuration(programme.level)}
                                </span>
                            </div>

                            <h1 className="text-2xl md:text-3xl font-black mt-2 leading-tight">
                                {displayTitle}
                            </h1>

                            <div className="flex flex-wrap items-center gap-2 mt-3">
                                {programme.merit && Number(programme.merit) > 0 && (
                                    <span className="text-xs font-extrabold text-emerald-200 bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 rounded-xl">
                                        Purata Merit UPU: {Number(programme.merit).toFixed(2)}%
                                    </span>
                                )}
                                {programme.notes && programme.notes !== '-' && (
                                    <span className="text-xs font-semibold text-white bg-white/10 px-3 py-1 rounded-xl border border-white/15">
                                        {programme.notes}
                                    </span>
                                )}
                            </div>

                            <div className="mt-3">
                                <RiasecBadges programme={programme} dark />
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-3">
                        <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs tracking-wider uppercase">
                            <FileText className="w-4 h-4" />
                            <span>Syarat Kelayakan Minimum SPM</span>
                        </div>

                        <div className="text-sm text-sky-50 leading-relaxed font-medium whitespace-pre-line bg-slate-950/35 p-5 rounded-xl border border-white/10">
                            {cleanRequirementText(programme.entry_requirement)}
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
