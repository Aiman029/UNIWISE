import React from 'react';

export default class AppErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        if (import.meta.env.DEV) {
            console.error('[UniWise ErrorBoundary]', error, info);
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#faf8ff] flex items-center justify-center p-6 font-sans text-slate-800">
                    <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center space-y-4">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center text-2xl font-black">
                            !
                        </div>
                        <h1 className="text-xl font-black text-slate-900">
                            Ralat Paparan Sementara
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                            Maaf, berlaku gangguan semasa memuatkan komponen halaman ini. Data anda kekal selamat.
                        </p>
                        <div className="pt-2 flex items-center justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="px-5 py-2.5 rounded-xl bg-[#18133d] hover:bg-indigo-900 text-amber-300 text-xs font-extrabold shadow transition cursor-pointer"
                            >
                                Muat Semula Halaman
                            </button>
                            <a
                                href="/"
                                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                            >
                                Laman Utama
                            </a>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
