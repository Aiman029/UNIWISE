import React, { useState } from 'react';
import { useForm, Link, Head } from '@inertiajs/react';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    ArrowLeft,
    AlertCircle,
    Info,
} from 'lucide-react';

const STAR_POSITIONS = [
    { top: '8%', left: '12%', size: 'w-1 h-1', opacity: 'opacity-60' },
    { top: '14%', left: '78%', size: 'w-1.5 h-1.5', opacity: 'opacity-70' },
    { top: '22%', left: '42%', size: 'w-1 h-1', opacity: 'opacity-40' },
    { top: '29%', left: '88%', size: 'w-1 h-1', opacity: 'opacity-50' },
    { top: '41%', left: '18%', size: 'w-1.5 h-1.5', opacity: 'opacity-45' },
    { top: '53%', left: '92%', size: 'w-1 h-1', opacity: 'opacity-65' },
    { top: '67%', left: '10%', size: 'w-1 h-1', opacity: 'opacity-50' },
    { top: '74%', left: '84%', size: 'w-1.5 h-1.5', opacity: 'opacity-55' },
    { top: '86%', left: '25%', size: 'w-1 h-1', opacity: 'opacity-40' },
    { top: '91%', left: '70%', size: 'w-1 h-1', opacity: 'opacity-60' },
];

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [showForgotNote, setShowForgotNote] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(e) {
        e.preventDefault();
        post('/login');
    }

    return (
        <div className="min-h-screen bg-[#070a18] text-white flex flex-col lg:flex-row relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white">
            <Head title="Log Masuk - UniWise" />

            {/* Left Side: Academic Fantasy Illustration & Titles */}
            <div className="relative w-full lg:w-[52%] min-h-[340px] sm:min-h-[420px] lg:min-h-screen flex flex-col justify-between overflow-hidden select-none">
                {/* Fantasy Artwork Background */}
                <img
                    src="/images/login-fantasy-bg.jpg"
                    alt="Ilustrasi Akademik Fantasi UniWise"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />

                {/* Gradient Overlays for Seamless Blend & Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070a18] via-[#070a18]/30 to-[#070a18]/20 lg:via-transparent" />
                <div className="hidden lg:block absolute inset-y-0 right-0 w-36 bg-gradient-to-l from-[#070a18] to-transparent" />

                {/* Top-Left Logo Only (No "UNIWISE" text beside it) */}
                <div className="relative z-10 p-6 sm:p-8 lg:p-10">
                    <Link href="/" className="inline-block group" aria-label="UniWise Laman Utama">
                        <img
                            src="/images/uniwise-icon.png"
                            alt="Logo UniWise"
                            className="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-[0_0_18px_rgba(139,92,246,0.6)] group-hover:scale-105 transition-transform duration-200"
                        />
                    </Link>
                </div>

                {/* Bottom-Left Hero Typography */}
                <div className="relative z-10 p-6 sm:p-8 lg:p-12 pt-16">
                    <h2 className="text-2xl sm:text-3xl xl:text-[34px] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                        Sistem Bimbingan Halatuju
                        <br />
                        Pendidikan SPM UniWise
                    </h2>
                    <p className="mt-3 text-base sm:text-lg font-semibold text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                        Lakar Laluan Impian Anda
                    </p>
                    <p className="mt-1 text-xs sm:text-sm font-normal text-slate-200/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                        Menerokai potensi dan laluan akademik terbaik
                    </p>
                </div>
            </div>

            {/* Right Side: Cyber Night Sky & Glassmorphic Login Card */}
            <div className="relative w-full lg:w-[48%] flex-1 flex flex-col items-center justify-center p-6 sm:p-10 lg:p-12 bg-gradient-to-br from-[#070a18] via-[#0c112b] to-[#15133a] overflow-hidden">
                {/* Ambient Nebula Glows */}
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

                {/* Subtle Starfield Particles */}
                {STAR_POSITIONS.map((star, idx) => (
                    <span
                        key={idx}
                        style={{ top: star.top, left: star.left }}
                        className={`absolute ${star.size} ${star.opacity} rounded-full bg-indigo-200 shadow-[0_0_6px_rgba(199,210,254,0.9)] pointer-events-none`}
                    />
                ))}

                <div className="relative z-10 w-full max-w-[460px]">
                    {/* Top Navigation Pill */}
                    <div className="mb-4 flex items-center justify-start">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/10 text-slate-300 hover:text-white text-xs font-medium backdrop-blur-md transition-all group shadow-sm"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 text-slate-300 group-hover:-translate-x-0.5 transition-transform" />
                            <span>Laman Utama</span>
                        </Link>
                    </div>

                    {/* Glassmorphic Card */}
                    <div className="relative bg-[#141937]/65 backdrop-blur-xl rounded-[24px] p-7 sm:p-9 border border-indigo-400/25 shadow-[0_20px_70px_-15px_rgba(0,0,0,0.85),0_0_45px_-10px_rgba(99,102,241,0.28)]">
                        {/* Card Header */}
                        <div className="text-center mb-7">
                            <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight text-white">
                                Log Masuk
                            </h1>
                            <p className="mt-2 text-sm italic text-slate-400 font-normal">
                                Bersedia untuk merintis laluan anda?
                            </p>
                        </div>

                        {/* Error Banner */}
                        {errors.email && (
                            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-medium flex items-center gap-2.5">
                                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                                <span>{errors.email}</span>
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            {/* Email Input */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2"
                                >
                                    Alamat Emel
                                </label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-300 transition-colors">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                        autoComplete="email"
                                        placeholder="admin@uniwise.com"
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-300/20 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/25 text-sm font-medium transition bg-[#1c2345]/75 hover:bg-[#212950]/85 focus:bg-[#212950] text-white outline-none placeholder:text-slate-400/75"
                                    />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2"
                                >
                                    Kata Laluan
                                </label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-300 transition-colors">
                                        <Lock className="w-4 h-4" />
                                    </div>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        required
                                        autoComplete="current-password"
                                        placeholder="••••••••"
                                        className="w-full pl-10 pr-11 py-3 rounded-xl border border-indigo-300/20 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/25 text-sm font-medium transition bg-[#1c2345]/75 hover:bg-[#212950]/85 focus:bg-[#212950] text-white outline-none placeholder:text-slate-400/75"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition cursor-pointer"
                                        tabIndex={-1}
                                        aria-label={showPassword ? 'Sembunyi kata laluan' : 'Papar kata laluan'}
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-rose-400 text-xs mt-1.5 font-medium">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Remember Me & Forgot Password */}
                            <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                                <label className="flex items-center gap-2 text-slate-300 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="w-4 h-4 rounded-md border-slate-500/60 bg-white/5 text-indigo-500 focus:ring-indigo-500/40 focus:ring-offset-0 cursor-pointer accent-indigo-500"
                                    />
                                    <span>Ingat saya</span>
                                </label>

                                <button
                                    type="button"
                                    onClick={() => setShowForgotNote(!showForgotNote)}
                                    className="text-indigo-300/80 hover:text-indigo-200 transition cursor-pointer"
                                >
                                    Lupa kata laluan?
                                </button>
                            </div>

                            {showForgotNote && (
                                <div className="p-3 rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-200 text-xs flex items-start gap-2">
                                    <Info className="w-4 h-4 flex-shrink-0 text-indigo-300 mt-0.5" />
                                    <span>
                                        Sila hubungi pentadbir sistem atau kaunselor untuk menetapkan semula kata laluan akaun anda.
                                    </span>
                                </div>
                            )}

                            {/* Primary Pill Submit Button */}
                            <div className="pt-1">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-500 hover:from-violet-500 hover:via-indigo-500 hover:to-blue-400 text-white text-sm font-bold tracking-wider shadow-[0_0_25px_rgba(99,102,241,0.5)] hover:shadow-[0_0_32px_rgba(99,102,241,0.7)] transition-all duration-200 active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <LogIn className="w-4 h-4" />
                                    <span>{processing ? 'SEDANG MEMPROSES...' : 'LOG MASUK'}</span>
                                </button>
                            </div>
                        </form>

                        {/* Register Link */}
                        <p className="mt-6 text-center text-xs text-slate-300">
                            Belum ada akaun?{' '}
                            <Link
                                href="/register"
                                className="font-bold text-cyan-400 hover:text-cyan-300 underline decoration-cyan-400/50 underline-offset-4 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)] transition"
                            >
                                Daftar Sekarang
                            </Link>
                        </p>

                        {/* Card Footer Mini Logo */}
                        <div className="mt-6 pt-2 flex items-center justify-center gap-1.5 opacity-85">
                            <img
                                src="/images/uniwise-icon.png"
                                alt="UniWise"
                                className="w-5 h-5 object-contain"
                            />
                            <span className="text-sm font-semibold tracking-tight text-slate-400">
                                uni<span className="text-indigo-300/75">wise</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
