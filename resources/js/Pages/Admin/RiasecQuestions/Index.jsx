import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Search,
    Plus,
    Edit2,
    Trash2,
    HelpCircle,
    Filter,
    X,
    AlertTriangle,
} from 'lucide-react';

export default function RiasecQuestionIndex({ questions, categories = [], filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || 'all');

    // Modals state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedQuestion, setSelectedQuestion] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    // Form state
    const [formData, setFormData] = useState({
        question_text: '',
        category: 'Realistic',
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(
            '/admin/riasec-questions',
            { search, category: categoryFilter },
            { preserveState: true }
        );
    };

    const handleCategoryFilter = (cat) => {
        setCategoryFilter(cat);
        router.get(
            '/admin/riasec-questions',
            { search, category: cat },
            { preserveState: true }
        );
    };

    const openAddModal = () => {
        setFormErrors({});
        setFormData({
            question_text: '',
            category: 'Realistic',
        });
        setIsAddModalOpen(true);
    };

    const submitAdd = (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);
        setFormErrors({});
        router.post('/admin/riasec-questions', formData, {
            onSuccess: () => {
                setIsAddModalOpen(false);
                setFormErrors({});
            },
            onError: (errs) => setFormErrors(errs || {}),
            onFinish: () => setIsSubmitting(false),
        });
    };

    const openEditModal = (q) => {
        setSelectedQuestion(q);
        setFormErrors({});
        setFormData({
            question_text: q.question_text,
            category: q.category,
        });
        setIsEditModalOpen(true);
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (isSubmitting || !selectedQuestion) return;
        setIsSubmitting(true);
        setFormErrors({});
        router.put(`/admin/riasec-questions/${selectedQuestion.id}`, formData, {
            onSuccess: () => {
                setIsEditModalOpen(false);
                setFormErrors({});
            },
            onError: (errs) => setFormErrors(errs || {}),
            onFinish: () => setIsSubmitting(false),
        });
    };

    const openDeleteModal = (q) => {
        setSelectedQuestion(q);
        setFormErrors({});
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (isSubmitting || !selectedQuestion) return;
        setIsSubmitting(true);
        setFormErrors({});
        router.delete(`/admin/riasec-questions/${selectedQuestion.id}`, {
            onSuccess: () => {
                setIsDeleteModalOpen(false);
                setFormErrors({});
            },
            onError: (errs) => setFormErrors(errs || {}),
            onFinish: () => setIsSubmitting(false),
        });
    };

    const categoryBadges = {
        Realistic: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        Investigative: 'bg-sky-50 text-sky-700 border-sky-200',
        Artistic: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
        Social: 'bg-amber-50 text-amber-700 border-amber-200',
        Enterprising: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        Conventional: 'bg-rose-50 text-rose-700 border-rose-200',
    };

    return (
        <AdminLayout activePage="riasec-questions">
            <Head title="Pengurusan Soalan RIASEC - Pentadbir UniWise" />

            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="bg-gradient-to-r from-sky-600 to-indigo-700 rounded-3xl p-6 md:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-sky-200">
                            PENGURUSAN INVENTORI PERSONALITI
                        </span>
                        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-wide mt-1">
                            PENGURUSAN SOALAN RIASEC
                        </h1>
                        <p className="text-xs text-sky-100 mt-1">
                            Urus bank soalan teori Holland RIASEC &amp; IMKS 2013 untuk penilaian personaliti pelajar.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={openAddModal}
                            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition"
                        >
                            <Plus className="w-4 h-4" />
                            <span>TAMBAH SOALAN BAHARU</span>
                        </button>
                    </div>
                </div>

                {/* Filter and Search Bar matching Figure 3.2.1.8.2 */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
                    <form onSubmit={handleSearch} className="relative w-full md:w-96">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Cari teks soalan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        />
                    </form>

                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
                            <Filter className="w-3.5 h-3.5" />
                            <span>Kategori RIASEC:</span>
                        </div>
                        <select
                            value={categoryFilter}
                            onChange={(e) => handleCategoryFilter(e.target.value)}
                            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                        >
                            <option value="all">Semua Kategori (R/I/A/S/E/C)</option>
                            {categories.map((c, idx) => (
                                <option key={idx} value={c}>
                                    {c} ({c.charAt(0)})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Question Table matching Figure 3.2.1.8.2 */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="bg-sky-600 text-white font-extrabold uppercase tracking-wider text-[11px]">
                                    <th className="py-3.5 px-4 text-center w-12">#</th>
                                    <th className="py-3.5 px-5">TEKS SOALAN</th>
                                    <th className="py-3.5 px-4 text-center">KATEGORI</th>
                                    <th className="py-3.5 px-4 text-center">TARIKH DITAMBAH</th>
                                    <th className="py-3.5 px-5 text-right">TINDAKAN</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-medium">
                                {questions.data && questions.data.length > 0 ? (
                                    questions.data.map((q, idx) => (
                                        <tr key={q.id} className="hover:bg-slate-50/80 transition">
                                            <td className="py-4 px-4 text-center font-bold text-slate-400">
                                                {q.id}
                                            </td>
                                            <td className="py-4 px-5 text-slate-800 font-semibold leading-relaxed">
                                                {q.question_text}
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                <span className={`inline-block font-extrabold text-[10px] uppercase px-2.5 py-0.5 rounded-full border ${categoryBadges[q.category] || 'bg-slate-100'}`}>
                                                    {q.category} ({q.category.charAt(0)})
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-center text-slate-500 text-[11px]">
                                                {new Date(q.created_at).toLocaleDateString('ms-MY')}
                                            </td>
                                            <td className="py-4 px-5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(q)}
                                                        className="p-1.5 bg-sky-50 text-sky-600 hover:bg-sky-600 hover:text-white rounded-lg transition"
                                                        title="Edit Soalan"
                                                    >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openDeleteModal(q)}
                                                        className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition"
                                                        title="Padam Soalan"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-8 text-center text-slate-400">
                                            Tiada rekod soalan RIASEC ditemui.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {questions.links && questions.links.length > 3 && (
                        <div className="p-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                            <span>
                                Menunjukkan {questions.from || 0} hingga {questions.to || 0} daripada {questions.total} rekod
                            </span>
                            <div className="flex gap-1">
                                {questions.links.map((link, idx) => (
                                    <button
                                        key={idx}
                                        disabled={!link.url}
                                        onClick={() => link.url && router.get(link.url)}
                                        className={`px-3 py-1 rounded-lg font-bold text-xs ${
                                            link.active
                                                ? 'bg-sky-600 text-white'
                                                : link.url
                                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                                : 'text-slate-300 cursor-not-allowed'
                                        }`}
                                    >
                                        {String(link.label).replace(/&laquo;/g, '«').replace(/&raquo;/g, '»')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add New Question Modal matching Figure 3.2.1.8.8 */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 animate-scale-in border border-slate-200 relative">
                        <button
                            type="button"
                            onClick={() => setIsAddModalOpen(false)}
                            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                                <Plus className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black uppercase text-slate-900">
                                    TAMBAH SOALAN RIASEC BAHARU
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Tambah item soalan baharu ke dalam penilaian personaliti
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitAdd} className="space-y-4 text-xs font-semibold">
                            {Object.keys(formErrors).length > 0 && (
                                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs space-y-1">
                                    {Object.values(formErrors).map((msg, i) => (
                                        <p key={i}>{msg}</p>
                                    ))}
                                </div>
                            )}

                            <div>
                                <label className="block text-slate-700 mb-1">Teks Soalan</label>
                                <textarea
                                    required
                                    rows="3"
                                    placeholder="cth: Saya suka membaiki alat elektrik atau perkakasan mekanikal."
                                    value={formData.question_text}
                                    onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 mb-1">Kategori RIASEC</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                                >
                                    <option value="Realistic">Realistik (R) - Praktikal &amp; Teknikal</option>
                                    <option value="Investigative">Investigatif (I) - Analitikal &amp; Saintifik</option>
                                    <option value="Artistic">Artistik (A) - Kreatif &amp; Inovatif</option>
                                    <option value="Social">Sosial (S) - Komunikasi &amp; Tolong Menolong</option>
                                    <option value="Enterprising">Enterprising (E) - Kepimpinan &amp; Perniagaan</option>
                                    <option value="Conventional">Konvensional (C) - Sistematik &amp; Pengurusan Rekod</option>
                                </select>
                            </div>

                            <div className="pt-3 flex gap-2">
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition uppercase disabled:opacity-50"
                                >
                                    BATAL
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-1/2 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md transition uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'MENYIMPAN...' : 'TAMBAH SOALAN'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Question Modal */}
            {isEditModalOpen && selectedQuestion && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 animate-scale-in border border-slate-200 relative">
                        <button
                            type="button"
                            onClick={() => setIsEditModalOpen(false)}
                            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                                <Edit2 className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black uppercase text-slate-900">
                                    SUNTING SOALAN RIASEC
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Kemaskini pernyataan soalan atau kategori
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitEdit} className="space-y-4 text-xs font-semibold">
                            {Object.keys(formErrors).length > 0 && (
                                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs space-y-1">
                                    {Object.values(formErrors).map((msg, i) => (
                                        <p key={i}>{msg}</p>
                                    ))}
                                </div>
                            )}

                            <div>
                                <label className="block text-slate-700 mb-1">Teks Soalan</label>
                                <textarea
                                    required
                                    rows="3"
                                    value={formData.question_text}
                                    onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 mb-1">Kategori RIASEC</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                                >
                                    <option value="Realistic">Realistik (R)</option>
                                    <option value="Investigative">Investigatif (I)</option>
                                    <option value="Artistic">Artistik (A)</option>
                                    <option value="Social">Sosial (S)</option>
                                    <option value="Enterprising">Enterprising (E)</option>
                                    <option value="Conventional">Konvensional (C)</option>
                                </select>
                            </div>

                            <div className="pt-3 flex gap-2">
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition uppercase disabled:opacity-50"
                                >
                                    BATAL
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-1/2 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-md transition uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'MENYIMPAN...' : 'KEMAS KINI SOALAN'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && selectedQuestion && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center animate-scale-in border border-slate-200">
                        <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4 bg-rose-100 text-rose-600">
                            <AlertTriangle className="w-8 h-8" />
                        </div>

                        <h3 className="text-base font-black text-slate-900 uppercase">
                            ADAKAH ANDA PASTI MAHU MEMADAM SOALAN INI?
                        </h3>
                        <p className="text-xs font-semibold text-slate-700 mt-2 px-2 italic">
                            "{selectedQuestion.question_text}"
                        </p>
                        <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase">
                            Kategori: {selectedQuestion.category}
                        </p>

                        <div className="mt-6 flex gap-2">
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition uppercase disabled:opacity-50"
                            >
                                BATAL
                            </button>
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={confirmDelete}
                                className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? 'MEMADAM...' : 'PADAM'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
