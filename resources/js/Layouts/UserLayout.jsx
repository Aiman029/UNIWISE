import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard,
    User as UserIcon,
    GraduationCap,
    HelpCircle,
    Compass,
    History as HistoryIcon,
    School,
    LogOut,
    X,
    Menu,
    LogIn,
    UserPlus,
    Sparkles,
    ChevronDown,
    ChevronRight,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react';
import { PageSkeleton } from '@/Components/Skeleton';
import HelpGuideDrawer from '@/Components/HelpGuideDrawer';
import ChatbotDrawer from '@/Components/ChatbotDrawer';
import FlashToast from '@/Components/FlashToast';
import { logoutFirebase } from '@/lib/firebase';

export default function UserLayout({ children, activePage = 'dashboard' }) {
    const { auth, flash = {} } = usePage().props;
    const user = auth?.user;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
    const [helpDrawerOpen, setHelpDrawerOpen] = useState(false);
    const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window === 'undefined') return false;
        try {
            return window.localStorage.getItem('uniwise_sidebar_collapsed_v1') === '1';
        } catch {
            return false;
        }
    });

    const toggleSidebarCollapse = () => {
        setSidebarCollapsed((prev) => {
            const next = !prev;
            try {
                window.localStorage.setItem('uniwise_sidebar_collapsed_v1', next ? '1' : '0');
            } catch {
                // Ignore storage errors
            }
            return next;
        });
    };

    // Close drawers on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setProfileDrawerOpen(false);
                setMobileMenuOpen(false);
                setHelpDrawerOpen(false);
                setChatDrawerOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Listen to Inertia router events for global progress loading
    useEffect(() => {
        let timer = null;
        const unbindStart = router.on('start', () => {
            timer = setTimeout(() => {
                setIsPageLoading(true);
            }, 80);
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
        { id: 'dashboard', label: 'Papan Pemuka', href: '/dashboard', icon: LayoutDashboard },
        { id: 'academic', label: 'Keputusan SPM & Merit', href: '/spm-results', icon: GraduationCap },
        { id: 'riasec', label: 'Ujian Minat RIASEC', href: '/riasec', icon: Compass },
        { id: 'directory', label: 'Direktori IPTA', href: '/directory', icon: School },
        { id: 'history', label: 'Rekod Sejarah', href: '/history', icon: HistoryIcon },
    ];

    const guestNavItems = [
        { id: 'home', label: 'Laman Utama', href: '/', icon: LayoutDashboard },
        { id: 'directory', label: 'Direktori IPTA', href: '/directory', icon: School },
        { id: 'login', label: 'Log Masuk', href: '/login', icon: LogIn },
        { id: 'register', label: 'Daftar Akaun', href: '/register', icon: UserPlus },
    ];

    // 5 Touch Points for Mobile Bottom Navigation Dock (High Contrast & Tactile)
    const mobileBottomDock = user
        ? [
              { id: 'dashboard', label: 'Utama', href: '/dashboard', icon: LayoutDashboard },
              { id: 'academic', label: 'Merit SPM', href: '/spm-results', icon: GraduationCap },
              { id: 'riasec', label: 'RIASEC', href: '/riasec', icon: Compass },
              { id: 'directory', label: 'IPTA', href: '/directory', icon: School },
              { id: 'profile', label: 'Akaun', isProfileToggle: true, icon: UserIcon },
          ]
        : [
              { id: 'home', label: 'Utama', href: '/', icon: LayoutDashboard },
              { id: 'directory', label: 'Direktori', href: '/directory', icon: School },
              { id: 'login', label: 'Log Masuk', href: '/login', icon: LogIn },
              { id: 'register', label: 'Daftar', href: '/register', icon: UserPlus },
          ];

    const handleLogout = async () => {
        setProfileDrawerOpen(false);
        await logoutFirebase();
        router.post('/logout');
    };

    const currentNavList = user ? navItems : guestNavItems;

    return (
        <div className="min-h-screen bg-[#faf8ff] flex flex-col font-sans text-slate-800 antialiased selection:bg-violet-600 selection:text-white">
            {/* Top Loading Progress Bar */}
            {isPageLoading && (
                <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-violet-100 overflow-hidden pointer-events-none">
                    <div className="h-full bg-gradient-to-r from-violet-600 via-purple-600 to-amber-500 animate-indeterminate" />
                </div>
            )}

            {/* High-Contrast Modern Topbar */}
            <header className="bg-white/95 backdrop-blur-md border-b border-purple-100/90 px-4 sm:px-6 py-3 flex justify-between items-center sticky top-0 z-40 shadow-xs">
                <div className="flex items-center gap-3">
                    {/* Mobile Hamburger Drawer Toggle */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden transition cursor-pointer"
                        aria-label="Buka Menu Sisi"
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>

                    {/* UniWise Brand Logo */}
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <img
                            src="/images/uniwise-logo.png"
                            alt="UniWise Logo"
                            className="h-9 sm:h-10 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
                        />
                    </Link>
                </div>

                {/* Right Side Header Items: AI Assistant + Help Button + Profile Pill or Guest Buttons */}
                <div className="flex items-center gap-2 sm:gap-3">
                    {user && (
                        <button
                            type="button"
                            onClick={() => setChatDrawerOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#18133d] to-violet-700 hover:from-indigo-950 hover:to-violet-600 text-white border border-violet-500/40 text-xs font-extrabold transition active:scale-95 cursor-pointer shadow-xs"
                            title="Buka Pembantu Kerjaya AI"
                        >
                            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span className="hidden sm:inline">Tanya AI</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setHelpDrawerOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-50 hover:bg-violet-100 text-violet-900 border border-violet-200 text-xs font-extrabold transition active:scale-95 cursor-pointer shadow-2xs"
                        title="Buka Panduan Penggunaan & Soalan Lazim"
                    >
                        <HelpCircle className="w-4 h-4 text-violet-600 shrink-0" />
                        <span className="hidden sm:inline">Panduan</span>
                    </button>

                    {user ? (
                        <button
                            type="button"
                            onClick={() => setProfileDrawerOpen((prev) => !prev)}
                            className="flex items-center gap-2.5 bg-white hover:bg-violet-50/50 border border-purple-100 active:scale-95 transition-all px-3 py-1.5 rounded-full shadow-xs cursor-pointer group"
                            title="Buka menu profil pengguna"
                            aria-expanded={profileDrawerOpen}
                            aria-haspopup="dialog"
                        >
                            {user?.avatar ? (
                                <img
                                    src={user.avatar}
                                    alt={user.name}
                                    className="w-6 h-6 rounded-full object-cover ring-2 ring-violet-500/40"
                                />
                            ) : (
                                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#18133d] via-indigo-700 to-violet-600 text-white text-[11px] font-extrabold flex items-center justify-center shadow-xs">
                                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                </div>
                            )}
                            <span className="text-xs sm:text-sm font-extrabold text-slate-800 pr-0.5 truncate max-w-[110px] sm:max-w-[160px]">
                                {user?.name || 'Pelajar'}
                            </span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                                    profileDrawerOpen ? 'rotate-180 text-violet-600' : 'group-hover:translate-y-0.5'
                                }`}
                            />
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                href="/login"
                                className="px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-full transition"
                            >
                                Log Masuk
                            </Link>
                            <Link
                                href="/register"
                                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-full shadow-sm transition active:scale-95"
                            >
                                Daftar Percuma
                            </Link>
                        </div>
                    )}
                </div>
            </header>

            {/* Profile Dropdown Drawer */}
            {profileDrawerOpen && (
                <div className="fixed inset-0 z-50 overflow-hidden">
                    <div
                        onClick={() => setProfileDrawerOpen(false)}
                        className="fixed inset-0 bg-slate-950/30 backdrop-blur-[2px] transition-opacity duration-150 animate-fade-in"
                        aria-hidden="true"
                    />

                    <div className="fixed top-14 sm:top-16 right-3 sm:right-6 z-50 w-64 max-w-[calc(100vw-24px)] bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden transform transition-all duration-150 animate-scale-up">
                        {/* User Header Summary */}
                        <div className="p-4 bg-gradient-to-r from-[#18133d] to-[#2c226b] text-white flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                {user?.avatar ? (
                                    <img
                                        src={user.avatar}
                                        alt={user.name}
                                        className="w-10 h-10 rounded-full object-cover ring-2 ring-violet-400 shadow-xs shrink-0"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-purple-500 text-white font-black text-sm flex items-center justify-center ring-2 ring-white/30 shadow-xs shrink-0">
                                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <div className="text-xs font-extrabold text-white truncate leading-tight">
                                        {user?.name}
                                    </div>
                                    <div className="text-[10px] text-purple-200 truncate mt-0.5 font-medium">
                                        {user?.email}
                                    </div>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setProfileDrawerOpen(false)}
                                className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
                                aria-label="Tutup"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Navigation Options inside Profile Drawer */}
                        <div className="p-2 space-y-1">
                            <Link
                                href="/profile"
                                onClick={() => setProfileDrawerOpen(false)}
                                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-violet-700 hover:bg-violet-50 transition group"
                            >
                                <div className="flex items-center gap-2.5">
                                    <UserIcon className="w-4 h-4 text-slate-400 group-hover:text-violet-600 transition shrink-0" />
                                    <span>Profil Saya</span>
                                </div>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-violet-600 group-hover:translate-x-0.5 transition" />
                            </Link>

                            <Link
                                href="/history"
                                onClick={() => setProfileDrawerOpen(false)}
                                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-violet-700 hover:bg-violet-50 transition group"
                            >
                                <div className="flex items-center gap-2.5">
                                    <HistoryIcon className="w-4 h-4 text-slate-400 group-hover:text-violet-600 transition shrink-0" />
                                    <span>Rekod Penilaian Sejarah</span>
                                </div>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-violet-600 group-hover:translate-x-0.5 transition" />
                            </Link>

                            <div className="border-t border-slate-100 my-1" />

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition group active:scale-[0.98] cursor-pointer"
                            >
                                <LogOut className="w-4 h-4 text-rose-500 group-hover:text-rose-600 transition shrink-0" />
                                <span>Log Keluar</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Auto-dismissing Floating Flash Toast */}
            <FlashToast flash={flash} />

            <div className="flex-1 flex relative">
                {/* Mobile Drawer Backdrop */}
                {mobileMenuOpen && (
                    <div
                        onClick={() => setMobileMenuOpen(false)}
                        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-30 md:hidden"
                    />
                )}

                {/* Deep Indigo Sidebar (Collapsible to Icon Rail on Desktop) */}
                <aside
                    className={`fixed md:sticky top-[61px] left-0 h-[calc(100vh-61px)] bg-[#18133d] text-slate-100 flex flex-col justify-between shadow-2xl z-30 transition-all duration-300 ease-in-out shrink-0 border-r border-[#2c226b]/80 ${
                        sidebarCollapsed ? 'w-64 md:w-20' : 'w-64'
                    } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
                >
                    <div className={`py-5 overflow-y-auto ${sidebarCollapsed ? 'px-3.5 md:px-2.5' : 'px-3.5'}`}>
                        <div
                            className={`mb-4 flex items-center ${
                                sidebarCollapsed ? 'px-3 md:px-0 md:justify-center' : 'px-3 justify-between'
                            }`}
                        >
                            <span
                                className={`text-[10px] font-black text-purple-200/70 uppercase tracking-widest ${
                                    sidebarCollapsed ? 'md:hidden' : ''
                                }`}
                            >
                                Menu Navigasi
                            </span>

                            {/* Desktop Collapse / Expand Toggle */}
                            <button
                                type="button"
                                onClick={toggleSidebarCollapse}
                                title={sidebarCollapsed ? 'Besarkan Menu Sisi' : 'Kecilkan Menu Sisi (Ikon Sahaja)'}
                                aria-label={sidebarCollapsed ? 'Besarkan Menu Sisi' : 'Kecilkan Menu Sisi'}
                                className="hidden md:inline-flex items-center justify-center p-1.5 rounded-xl bg-[#241c56] hover:bg-[#2c226b] text-purple-200 hover:text-white border border-purple-400/20 transition cursor-pointer"
                            >
                                {sidebarCollapsed ? (
                                    <PanelLeftOpen className="w-4 h-4 text-amber-400" />
                                ) : (
                                    <PanelLeftClose className="w-4 h-4" />
                                )}
                            </button>
                        </div>

                        <nav className="space-y-1.5">
                            {currentNavList.map((item) => {
                                const Icon = item.icon;
                                const isActive = activePage === item.id;
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        title={sidebarCollapsed ? item.label : undefined}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center rounded-2xl text-xs sm:text-sm transition-all duration-150 group ${
                                            sidebarCollapsed
                                                ? 'justify-between md:justify-center px-3.5 md:px-2 py-3'
                                                : 'justify-between px-3.5 py-3'
                                        } ${
                                            isActive
                                                ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white font-extrabold shadow-lg shadow-violet-600/35 ring-1 ring-white/20'
                                                : 'text-purple-200/75 hover:text-white hover:bg-[#241c56] font-semibold'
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
                                            <span className={sidebarCollapsed ? 'md:hidden' : ''}>
                                                {item.label}
                                            </span>
                                        </div>

                                        {isActive && (
                                            <span
                                                className={`w-2 h-2 rounded-full bg-amber-400 shadow-sm shadow-amber-400/80 animate-pulse ${
                                                    sidebarCollapsed ? 'md:hidden' : ''
                                                }`}
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Sidebar Footer Info */}
                    <div
                        className={`p-4 border-t border-[#2c226b]/80 bg-[#140f35] text-center flex flex-col items-center ${
                            sidebarCollapsed ? 'md:px-2' : ''
                        }`}
                    >
                        <img
                            src="/images/uniwise-icon.png"
                            alt="UniWise"
                            className="w-7 h-7 object-contain mb-1.5 opacity-90 brightness-110"
                        />
                        <div className={sidebarCollapsed ? 'md:hidden' : ''}>
                            <div className="inline-flex items-center gap-1.5 text-[11px] text-purple-300 font-extrabold tracking-tight">
                                <Sparkles className="w-3 h-3 text-amber-400" />
                                <span>UniWise Pro &bull; Bimbingan SPM</span>
                            </div>
                            <div className="text-[10px] text-purple-300/60 mt-0.5">
                                Enjin Padanan UPU &amp; RIASEC Holland
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Content Area (Contrast background so cards pop with depth) */}
                <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full relative min-h-[500px] pb-28 md:pb-12">
                    {isPageLoading ? (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex items-center justify-between p-3.5 bg-blue-50 border border-blue-200/80 rounded-2xl text-xs font-bold text-blue-800 shadow-2xs mb-4">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping shrink-0" />
                                    <span>Sedang memuat naik data... Sila tunggu sebentar.</span>
                                </div>
                                <span className="text-[10px] uppercase font-black text-blue-700 bg-white px-2.5 py-0.5 rounded-lg border border-blue-200 shadow-2xs shrink-0">
                                    Segerak UniWise
                                </span>
                            </div>
                            <PageSkeleton page={activePage} />
                        </div>
                    ) : (
                        children
                    )}
                </main>
            </div>

            {/* Mobile Bottom Navigation Dock */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#18133d]/95 backdrop-blur-md border-t border-[#2c226b] shadow-2xl px-2 py-1.5 flex items-center justify-around">
                {mobileBottomDock.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;

                    if (item.isProfileToggle) {
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setProfileDrawerOpen((prev) => !prev)}
                                className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all cursor-pointer ${
                                    profileDrawerOpen ? 'text-amber-300 font-bold' : 'text-purple-200/75 hover:text-white'
                                }`}
                            >
                                <div className="p-1 rounded-xl">
                                    <Icon className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-bold tracking-tight mt-0.5">
                                    {item.label}
                                </span>
                            </button>
                        );
                    }

                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all ${
                                isActive
                                    ? 'text-amber-300 font-extrabold'
                                    : 'text-purple-200/75 hover:text-white font-medium'
                            }`}
                        >
                            <div className={`p-1 rounded-xl ${isActive ? 'bg-violet-600/30 text-amber-300 ring-1 ring-violet-400/40' : ''}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] tracking-tight mt-0.5">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
            {/* Global Help & FAQ Drawer */}
            <HelpGuideDrawer open={helpDrawerOpen} onClose={() => setHelpDrawerOpen(false)} />

            {/* Ephemeral AI Career Guidance Chatbot Drawer (Authenticated Users Only) */}
            {user && (
                <ChatbotDrawer open={chatDrawerOpen} onClose={() => setChatDrawerOpen(false)} />
            )}
        </div>
    );
}
