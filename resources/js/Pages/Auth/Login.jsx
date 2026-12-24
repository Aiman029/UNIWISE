import React, { useState } from 'react';
import { useForm, Link, Head, router } from '@inertiajs/react';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    ArrowLeft,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react';
import {
    firebaseEnabled,
    signInWithGooglePopup,
    signInWithFirebaseEmail,
    sendFirebasePasswordReset,
    resendFirebaseEmailVerification,
    logoutFirebase,
    mapFirebaseAuthError,
} from '@/lib/firebase';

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
    const [firebaseBusy, setFirebaseBusy] = useState(false);
    const [firebaseError, setFirebaseError] = useState('');
    const [resetMessage, setResetMessage] = useState('');
    const [unverifiedUser, setUnverifiedUser] = useState(null);
    const [forgotMode, setForgotMode] = useState(false);
    const [resetEmail, setResetEmail] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const isSubmitting = processing || firebaseBusy;
    const displayError = firebaseError || errors.email;

    function syncFirebaseSession(idToken) {
        return new Promise((resolve) => {
            router.post(
                '/auth/firebase',
                {
                    id_token: idToken,
                    remember: data.remember,
                },
                {
                    onError: (errs) => {
                        setFirebaseError(errs.email || 'Pengesahan sesi gagal.');
                    },
                    onFinish: () => {
                        setFirebaseBusy(false);
                        resolve();
                    },
                }
            );
        });
    }

    async function handleGoogleLogin() {
        setFirebaseError('');
        setResetMessage('');
        setFirebaseBusy(true);
        try {
            const { idToken } = await signInWithGooglePopup();
            await syncFirebaseSession(idToken);
        } catch (err) {
            setFirebaseError(mapFirebaseAuthError(err));
            setFirebaseBusy(false);
        }
    }

    function openForgotMode() {
        setFirebaseError('');
        setResetMessage('');
        setResetEmail(data.email.trim());
        setForgotMode(true);
    }

    async function handleForgotPassword(e) {
        if (e) e.preventDefault();
        setFirebaseError('');
        setResetMessage('');
        const targetEmail = (forgotMode ? resetEmail : data.email).trim();
        if (!targetEmail) {
            setFirebaseError('Sila masukkan alamat emel anda untuk menetapkan semula kata laluan.');
            return;
        }
        setFirebaseBusy(true);
        try {
            await sendFirebasePasswordReset(targetEmail);
            setResetMessage(
                `Jika akaun emel wujud, pautan tetapan semula kata laluan telah dihantar ke ${targetEmail}. Sila semak peti masuk atau folder Spam.`
            );
        } catch (err) {
            setFirebaseError(mapFirebaseAuthError(err));
        } finally {
            setFirebaseBusy(false);
        }
    }

    async function submit(e) {
        e.preventDefault();
        setFirebaseError('');
        setResetMessage('');

        if (!firebaseEnabled) {
            post('/login');
            return;
        }

        setFirebaseBusy(true);
        try {
            const { user, idToken } = await signInWithFirebaseEmail(data.email, data.password);
            if (!user.emailVerified) {
                setUnverifiedUser(user);
                setFirebaseError(
                    'Alamat emel anda belum disahkan. Sila klik pautan pengesahan yang dihantar ke peti masuk anda.'
                );
                setFirebaseBusy(false);
                return;
            }
            setUnverifiedUser(null);
            await syncFirebaseSession(idToken);
        } catch (err) {
            const code = err?.code || '';
            // Fallback to local Laravel auth for existing seeded/local accounts not yet in Firebase
            if (
                code === 'auth/user-not-found' ||
                code === 'auth/invalid-credential' ||
                code === 'auth/wrong-password' ||
                code === 'auth/operation-not-allowed'
            ) {
                setFirebaseBusy(false);
                post('/login');
                return;
            }
            setFirebaseError(mapFirebaseAuthError(err));
            setFirebaseBusy(false);
        }
    }

    async function handleResendVerification() {
        if (!unverifiedUser) return;
        setFirebaseError('');
        setResetMessage('');
        setFirebaseBusy(true);
        try {
            await resendFirebaseEmailVerification(unverifiedUser);
            setResetMessage(`Pautan pengesahan baharu telah dihantar ke ${unverifiedUser.email}.`);
            await logoutFirebase();
            setUnverifiedUser(null);
        } catch (err) {
            setFirebaseError(mapFirebaseAuthError(err));
        } finally {
            setFirebaseBusy(false);
        }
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
                                {forgotMode ? 'Lupa Kata Laluan' : 'Log Masuk'}
                            </h1>
                            <p className="mt-2 text-sm italic text-slate-400 font-normal">
                                {forgotMode
                                    ? 'Masukkan emel berdaftar anda untuk menerima pautan reset.'
                                    : 'Bersedia untuk merintis laluan anda?'}
                            </p>
                        </div>

                        {/* Error & Reset Banners */}
                        {displayError && (
                            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-medium space-y-2">
                                <div className="flex items-center gap-2.5">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                                    <span>{displayError}</span>
                                </div>
                                {unverifiedUser && (
                                    <button
                                        type="button"
                                        onClick={handleResendVerification}
                                        disabled={isSubmitting}
                                        className="ml-6 text-[11px] font-bold text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer disabled:opacity-50"
                                    >
                                        Hantar Semula Pautan Pengesahan
                                    </button>
                                )}
                            </div>
                        )}

                        {resetMessage && (
                            <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-medium flex items-center gap-2.5">
                                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                                <span>{resetMessage}</span>
                            </div>
                        )}

                        {forgotMode ? (
                            <form onSubmit={handleForgotPassword} className="space-y-5">
                                <div>
                                    <label
                                        htmlFor="reset-email"
                                        className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2"
                                    >
                                        Alamat Emel Berdaftar
                                    </label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-300 transition-colors">
                                            <Mail className="w-4 h-4" />
                                        </div>
                                        <input
                                            id="reset-email"
                                            type="email"
                                            value={resetEmail}
                                            onChange={(e) => setResetEmail(e.target.value)}
                                            required
                                            autoFocus
                                            autoComplete="email"
                                            placeholder="pelajar@contoh.com"
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-300/20 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/25 text-sm font-medium transition bg-[#1c2345]/75 hover:bg-[#212950]/85 focus:bg-[#212950] text-white outline-none placeholder:text-slate-400/75"
                                        />
                                    </div>
                                </div>

                                <p className="text-[11px] text-slate-400 leading-relaxed bg-white/[0.04] border border-white/10 rounded-xl p-3">
                                    Khas untuk akaun <strong className="text-slate-200">emel &amp; kata laluan</strong>. Jika anda log masuk menggunakan Google, sila urus kata laluan terus melalui Akaun Google anda.
                                </p>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-500 hover:from-violet-500 hover:via-indigo-500 hover:to-blue-400 text-white text-sm font-bold tracking-wider shadow-[0_0_25px_rgba(99,102,241,0.5)] hover:shadow-[0_0_32px_rgba(99,102,241,0.7)] transition-all duration-200 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                                >
                                    {isSubmitting ? 'MENGHANTAR...' : 'HANTAR PAUTAN RESET'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setForgotMode(false);
                                        setFirebaseError('');
                                        setResetMessage('');
                                    }}
                                    className="w-full py-2 text-xs font-semibold text-indigo-300 hover:text-white transition cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    <span>Kembali ke Log Masuk</span>
                                </button>
                            </form>
                        ) : (
                        <>
                        {/* Google Sign-In via Firebase */}
                        {firebaseEnabled && (
                            <>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={handleGoogleLogin}
                                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-sm font-bold shadow-md transition-all duration-200 active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-3"
                                >
                                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                                        <path
                                            fill="#4285F4"
                                            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                                        />
                                        <path
                                            fill="#EA4335"
                                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                                        />
                                    </svg>
                                    <span>Log Masuk dengan Google</span>
                                </button>

                                <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    <div className="h-px flex-1 bg-white/10" />
                                    <span>atau dengan emel</span>
                                    <div className="h-px flex-1 bg-white/10" />
                                </div>
                            </>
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
                                        placeholder="pelajar@contoh.com"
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
                                    onClick={openForgotMode}
                                    disabled={isSubmitting}
                                    className="font-bold text-amber-300 hover:text-amber-200 underline decoration-amber-300/60 underline-offset-4 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)] transition cursor-pointer disabled:opacity-50"
                                >
                                    Lupa kata laluan?
                                </button>
                            </div>

                            {/* Primary Pill Submit Button */}
                            <div className="pt-1">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-500 hover:from-violet-500 hover:via-indigo-500 hover:to-blue-400 text-white text-sm font-bold tracking-wider shadow-[0_0_25px_rgba(99,102,241,0.5)] hover:shadow-[0_0_32px_rgba(99,102,241,0.7)] transition-all duration-200 active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <LogIn className="w-4 h-4" />
                                    <span>{isSubmitting ? 'SEDANG MEMPROSES...' : 'LOG MASUK'}</span>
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
                        </>
                        )}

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
