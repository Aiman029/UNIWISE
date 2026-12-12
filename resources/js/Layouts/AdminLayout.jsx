import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    BookOpen,
    HelpCircle,
    Sliders,
    LogOut,
    CheckCircle,
    AlertCircle,
    Shield,
} from 'lucide-react';
import { CardSkeleton } from '@/Components/Skeleton';
import { logoutFirebase } from '@/lib/firebase';

export default function AdminLayout({ children, activePage = 'dashboard' }) {
    const { auth, flash = {} } = usePage().props;
    const user = auth?.user;
    const [isPageLoading, setIsPageLoading] = useState(false);

    useEffect(() => {
        let timer = null;
        const unbindStart = router.on('start', () => {
            timer = setTimeout(() => setIsPageLoading(true), 80);
        });
        const unbindFinish = router.on('finish', () => {
            if (timer) clearTimeout(timer);
            setIsPageLoading(false);
        });
        const unbindError = router.on('error', () => {
            if (timer) clearTimeout(timer);
            setIsPageLoading(false);
        });
        return () => {
            if (timer) clearTimeout(timer);
            unbindStart();
            unbindFinish();
            unbindError();
        };
    }, []);

    const navItems = [
        { id: 'dashboard', label: 'Papan Pemuka', href: '/admin/dashboard', icon: LayoutDashboard },
        { id: 'users', label: 'Akaun Pengguna', href: '/admin/users', icon: Users },
        { id: 'programmes', label: 'Maklumat Program', href: '/admin/programmes', icon: BookOpen },
        { id: 'riasec-questions', label: 'Soalan RIASEC', href: '/admin/riasec-questions', icon: HelpCircle },
        { id: 'recommendation-rules', label: 'Peraturan Padanan', href: '/admin/recommendation-rules', icon: Sliders },
    ];

    const handleLogout = async () => {
        await logoutFirebase();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-[#faf8ff] flex flex-col font-sans text-slate-800 antialiased selection:bg-violet-600 selection:text-white">
            {/* Top Loading Progress Bar */}
            {isPageLoading && (
                <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-violet-100 overflow-hidden pointer-events-none">
                    <div className="h-full bg-gradient-to-r from-violet-600 via-purple-600 to-amber-500 animate-indeterminate" />
                </div>
            )}
            {/* Top Navbar */}
            <header className="bg-white/95 backdrop-blur-md border-b border-purple-100/90 text-slate-800 shadow-xs px-6 py-3 flex justify-between items-center sticky top-0 z-30">
                <Link href="/admin/dashboard" className="flex items-center gap-3 group">
                    <img
                        src="/images/uniwise-logo.png"
                        alt="UniWise Logo"
                        className="h-8 sm:h-9 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider bg-[#18133d] text-amber-300 px-2.5 py-1 rounded-full shadow-xs border border-[#2c226b]">
                        Pentadbir
                    </span>
                </Link>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-violet-50 px-3.5 py-1.5 rounded-full border border-violet-200 text-xs font-extrabold text-[#18133d] shadow-2xs">
                        <Shield className="w-3.5 h-3.5 text-violet-600" />
                        <span>{user?.name || 'Pentadbir 1'}</span>
                    </div>

                    <button
                        onClick={handleLogout}
                        title="Log Keluar ke Laman Utama"
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold border border-rose-200 transition shadow-2xs group cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5 group-hover:scale-110 transition" />
                        <span>Log Keluar</span>
                    </button>
                </div>
            </header>

            {/* Flash Banners */}
            {flash?.success && (
                <div className="bg-emerald-600 text-white px-6 py-3 shadow-md flex items-center text-sm font-semibold tracking-wide animate-fade-in">
                    <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
                        <CheckCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                </div>
            )}

            {flash?.error && (
                <div className="bg-rose-600 text-white px-6 py-3 shadow-md flex items-center text-sm font-semibold tracking-wide animate-fade-in">
                    <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{flash.error}</span>
                    </div>
                </div>
            )}

            <div className="flex-1 flex">
                {/* Left Sidebar (Deep Indigo matching UniWise Brand) */}
                <aside className="w-64 bg-[#18133d] text-slate-100 flex flex-col justify-between shadow-2xl min-h-[calc(100vh-56px)] shrink-0 border-r border-[#2c226b]/80">
                    <div className="py-6 px-3.5">
                        <div className="px-3 mb-5">
                            <h2 className="text-[10px] font-black text-purple-200/70 uppercase tracking-widest">
                                Panel Kawalan Pentadbir
                            </h2>
                        </div>

                        <nav className="space-y-1.5">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = activePage === item.id;
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        className={`flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm transition-all duration-150 group ${
                                            isActive
                                                ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white font-extrabold shadow-lg shadow-violet-600/35 ring-1 ring-white/20'
                                                : 'text-purple-200/75 hover:bg-[#241c56] hover:text-white font-semibold'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`p-1.5 rounded-xl transition shrink-0 ${
                                                    isActive
                                                        ? 'bg-white/20 text-white shadow-xs'
                                                        : 'text-purple-300/60 group-hover:text-purple-200'
                                                }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <span>{item.label}</span>
                                        </div>

                                        {isActive && (
                                            <span className="w-2 h-2 rounded-full bg-amber-400 shadow-sm shadow-amber-400/80 animate-pulse" />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Sidebar Footer Info */}
                    <div className="p-4 border-t border-[#2c226b]/80 bg-[#140f35] text-center">
                        <span className="text-[11px] text-purple-300/80 font-bold">
                            Panel Pentadbir UniWise
                        </span>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full relative min-h-[500px]">
                    {isPageLoading ? (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex items-center justify-between p-3.5 bg-violet-50 border border-violet-200 rounded-2xl text-xs font-bold text-violet-900">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-violet-600 animate-ping" />
                                    <span>Memuatkan data pentadbir... Sila tunggu sebentar.</span>
                                </div>
                                <span className="text-[10px] uppercase font-black text-violet-700 bg-white px-2 py-0.5 rounded border border-violet-200">
                                    Segerak Pentadbir
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <CardSkeleton />
                                <CardSkeleton />
                                <CardSkeleton />
                            </div>
                            <CardSkeleton className="min-h-[250px]" />
                        </div>
                    ) : (
                        children
                    )}
                </main>
            </div>
        </div>
    );
}
