import React, { useState } from 'react';
import { useForm, Link, Head, router } from '@inertiajs/react';
import {
    User as UserIcon,
    Mail,
    Lock,
    Eye,
    EyeOff,
    UserPlus,
    ArrowLeft,
    AlertCircle,
    ShieldCheck,
    MailCheck,
} from 'lucide-react';
import {
    firebaseEnabled,
    signInWithGooglePopup,
    registerWithFirebaseEmail,
    resendFirebaseEmailVerification,
    logoutFirebase,
    mapFirebaseAuthError,
} from '@/lib/firebase';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [firebaseBusy, setFirebaseBusy] = useState(false);
    const [firebaseError, setFirebaseError] = useState('');
    const [verificationSentEmail, setVerificationSentEmail] = useState('');
    const [resendSuccess, setResendSuccess] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const isSubmitting = processing || firebaseBusy;

    function syncFirebaseSession(idToken, displayName = '') {
        return new Promise((resolve) => {
            router.post(
                '/auth/firebase',
                {
                    id_token: idToken,
                    name: displayName,
                    remember: true,
                },
                {
                    onError: (errs) => {
                        setFirebaseError(errs.email || 'Pendaftaran sesi gagal.');
                    },
                    onFinish: () => {
                        setFirebaseBusy(false);
                        resolve();
                    },
                }
            );
        });
    }

    async function handleGoogleRegister() {
        setFirebaseError('');
        setFirebaseBusy(true);
        try {
            const { idToken } = await signInWithGooglePopup();
            await syncFirebaseSession(idToken);
        } catch (err) {
            setFirebaseError(mapFirebaseAuthError(err));
            setFirebaseBusy(false);
        }
    }

    async function submit(e) {
        e.preventDefault();
        setFirebaseError('');

        if (!firebaseEnabled) {
            post('/register');
            return;
        }

        if (data.password.length < 8 || !/[A-Za-z]/.test(data.password) || !/\d/.test(data.password)) {
            setFirebaseError('Kata laluan mestilah sekurang-kurangnya 8 aksara dan mengandungi huruf serta nombor.');
            return;
        }
        if (data.password !== data.password_confirmation) {
            setFirebaseError('Pengesahan kata laluan tidak sepadan.');
            return;
        }

        setFirebaseBusy(true);
        try {
            await registerWithFirebaseEmail(data.name, data.email, data.password);
            setVerificationSentEmail(data.email.trim());
            setFirebaseBusy(false);
        } catch (err) {
            if (err?.code === 'auth/operation-not-allowed') {
                setFirebaseBusy(false);
                post('/register');
                return;
            }
            setFirebaseError(mapFirebaseAuthError(err));
            setFirebaseBusy(false);
        }
    }

    async function handleResendEmail() {
        setFirebaseError('');
        setResendSuccess('');
        setFirebaseBusy(true);
        try {
            await resendFirebaseEmailVerification();
            setResendSuccess('Pautan pengesahan baharu telah dihantar ke emel anda.');
        } catch (err) {
            setFirebaseError(mapFirebaseAuthError(err));
        } finally {
            setFirebaseBusy(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#070b14] text-slate-800 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white bg-grid-pattern">
            <Head title="Daftar Akaun - UniWise" />

            {/* Ambient Background Glows */}
            <div className="absolute -top-40 -left-40 w-[450px] h-[450px] bg-gradient-to-br from-blue-600/30 via-indigo-600/20 to-transparent rounded-full blur-3xl pointer-events-none animate-float" />
            <div className="absolute -bottom-40 -right-40 w-[450px] h-[450px] bg-gradient-to-tl from-purple-600/30 via-violet-600/20 to-transparent rounded-full blur-3xl pointer-events-none animate-float" style={{ animationDelay: '2.5s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

            {/* Top Navigation Link */}
            <div className="w-full max-w-md mb-4 flex items-center justify-between z-20">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-slate-200 hover:text-white text-xs font-bold backdrop-blur-md transition-all group shadow-md"
                >
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform text-indigo-400" />
                    <span>Laman Utama</span>
                </Link>

                <span className="text-[11px] font-bold text-slate-400">
                    UniWise v2.0
                </span>
            </div>

            {/* Centered Clean Luxury Card */}
            <div className="relative w-full max-w-md bg-white rounded-[32px] p-7 sm:p-9 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85),0_0_60px_-10px_rgba(99,102,241,0.25)] border border-white/20 overflow-hidden z-10 animate-scale-up">
                {/* Thin Top Ambient Light Bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 via-purple-500 to-amber-400" />

                {/* Logo & Header */}
                <div className="flex flex-col items-center text-center mb-6 pt-1">
                    <Link href="/" className="inline-block group mb-3">
                        <img
                            src="/images/uniwise-logo.png"
                            alt="UniWise Logo"
                            className="h-12 sm:h-14 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
                        />
                    </Link>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 font-display">
                        Daftar Akaun
                    </h1>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                        Sistem Bimbingan Halatuju Pendidikan SPM UniWise
                    </p>
                </div>

                {firebaseError && (
                    <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                        <span>{firebaseError}</span>
                    </div>
                )}

                {verificationSentEmail ? (
                    <div className="text-center space-y-4 py-2">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                            <MailCheck className="w-7 h-7" />
                        </div>
                        <div className="space-y-1.5">
                            <h2 className="text-lg font-black text-slate-900 font-display">
                                Sahkan Alamat Emel Anda
                            </h2>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Pautan pengesahan telah dihantar ke{' '}
                                <strong className="text-indigo-700">{verificationSentEmail}</strong>. Sila buka peti
                                masuk (atau folder Spam) dan klik pautan tersebut sebelum log masuk.
                            </p>
                        </div>

                        {resendSuccess && (
                            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                                {resendSuccess}
                            </p>
                        )}

                        <div className="space-y-2.5 pt-2">
                            <Link
                                href="/login"
                                onClick={() => logoutFirebase()}
                                className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-black tracking-wider rounded-2xl shadow-lg transition flex items-center justify-center"
                            >
                                TERUSKAN KE LOG MASUK
                            </Link>
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleResendEmail}
                                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition cursor-pointer disabled:opacity-50"
                            >
                                {isSubmitting ? 'Menghantar...' : 'Hantar Semula Pautan Pengesahan'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {firebaseEnabled && (
                    <>
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={handleGoogleRegister}
                            className="w-full py-2.5 px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-50"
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
                            <span>Daftar dengan Google</span>
                        </button>

                        <div className="my-4 flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            <div className="h-px flex-1 bg-slate-200" />
                            <span>atau daftar dengan emel</span>
                            <div className="h-px flex-1 bg-slate-200" />
                        </div>
                    </>
                )}

                <form onSubmit={submit} className="space-y-4">
                    {/* Name Input */}
                    <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                            Nama Penuh
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                <UserIcon className="w-4 h-4" />
                            </div>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                placeholder="cth. Muhammad Aiman"
                                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium transition bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 outline-none placeholder:text-slate-400 shadow-2xs"
                            />
                        </div>
                        {errors.name && (
                            <p className="text-rose-600 text-xs mt-1 font-semibold">{errors.name}</p>
                        )}
                    </div>

                    {/* Email Input */}
                    <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                            Alamat Emel
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                <Mail className="w-4 h-4" />
                            </div>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                placeholder="pelajar@contoh.com"
                                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium transition bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 outline-none placeholder:text-slate-400 shadow-2xs"
                            />
                        </div>
                        {errors.email && (
                            <p className="text-rose-600 text-xs mt-1 font-semibold">{errors.email}</p>
                        )}
                    </div>

                    {/* Password Input */}
                    <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                            Kata Laluan
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                <Lock className="w-4 h-4" />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                required
                                placeholder="Min. 8 aksara (huruf & nombor)"
                                className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium transition bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 outline-none placeholder:text-slate-400 shadow-2xs"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition cursor-pointer"
                                tabIndex={-1}
                                aria-label={showPassword ? 'Sembunyi kata laluan' : 'Papar kata laluan'}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-rose-600 text-xs mt-1 font-semibold">{errors.password}</p>
                        )}
                    </div>

                    {/* Confirm Password Input */}
                    <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                            Sahkan Kata Laluan
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                <Lock className="w-4 h-4" />
                            </div>
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                required
                                placeholder="Ulang kata laluan"
                                className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium transition bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 outline-none placeholder:text-slate-400 shadow-2xs"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition cursor-pointer"
                                tabIndex={-1}
                                aria-label={showConfirmPassword ? 'Sembunyi kata laluan' : 'Papar kata laluan'}
                            >
                                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {/* Navigation link */}
                    <div className="pt-1 text-xs text-center text-slate-500">
                        Sudah mempunyai akaun?{' '}
                        <Link
                            href="/login"
                            className="font-extrabold text-indigo-600 hover:text-indigo-800 underline decoration-indigo-300 transition"
                        >
                            Log Masuk Di Sini
                        </Link>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 text-white text-sm font-black tracking-wider rounded-2xl shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 relative overflow-hidden group"
                        >
                            <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12 -translate-x-full group-hover:animate-sweep pointer-events-none" />
                            <UserPlus className="w-4 h-4" />
                            <span>{isSubmitting ? 'SEDANG MENDAFTAR...' : 'DAFTAR AKAUN SEKARANG'}</span>
                        </button>
                    </div>
                </form>
                    </>
                )}

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Dilindungi dengan penyulitan sesi &bull; UPSI FYP</span>
                </div>
            </div>
        </div>
    );
}
