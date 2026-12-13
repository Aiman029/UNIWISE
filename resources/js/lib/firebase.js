const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let sdkPromise = null;

/**
 * Lazily load Firebase App + Auth SDK only when Firebase login/logout is actually invoked.
 * Keeps ~450 kB of Firebase SDK off initial page loads for non-auth pages.
 */
async function loadFirebaseAuth() {
    if (!firebaseEnabled) {
        return { auth: null, googleProvider: null, authMod: null };
    }

    if (!sdkPromise) {
        sdkPromise = Promise.all([import('firebase/app'), import('firebase/auth')]).then(
            ([appMod, authMod]) => {
                const app =
                    appMod.getApps().length > 0
                        ? appMod.getApp()
                        : appMod.initializeApp(firebaseConfig);
                const auth = authMod.getAuth(app);
                const googleProvider = new authMod.GoogleAuthProvider();
                googleProvider.setCustomParameters({ prompt: 'select_account' });
                return { auth, googleProvider, authMod };
            }
        );
    }

    return sdkPromise;
}

export async function signInWithGooglePopup() {
    const { auth, googleProvider, authMod } = await loadFirebaseAuth();
    if (!auth || !googleProvider || !authMod) {
        throw new Error('Konfigurasi Firebase belum lengkap.');
    }
    const result = await authMod.signInWithPopup(auth, googleProvider);
    const idToken = await result.user.getIdToken();
    return { user: result.user, idToken };
}

export async function signInWithFirebaseEmail(email, password) {
    const { auth, authMod } = await loadFirebaseAuth();
    if (!auth || !authMod) {
        throw new Error('Konfigurasi Firebase belum lengkap.');
    }
    const credential = await authMod.signInWithEmailAndPassword(auth, email.trim(), password);
    const idToken = await credential.user.getIdToken();
    return { user: credential.user, idToken };
}

export async function registerWithFirebaseEmail(name, email, password) {
    const { auth, authMod } = await loadFirebaseAuth();
    if (!auth || !authMod) {
        throw new Error('Konfigurasi Firebase belum lengkap.');
    }
    const credential = await authMod.createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name && name.trim()) {
        await authMod.updateProfile(credential.user, { displayName: name.trim() });
    }
    await authMod.sendEmailVerification(credential.user);
    const idToken = await credential.user.getIdToken(true);
    return { user: credential.user, idToken };
}

export async function resendFirebaseEmailVerification(targetUser = null) {
    const { auth, authMod } = await loadFirebaseAuth();
    const user = targetUser || auth?.currentUser;
    if (!user || !authMod) {
        throw new Error('Tiada sesi pengguna aktif untuk menghantar semula pautan pengesahan.');
    }
    await authMod.sendEmailVerification(user);
}

export async function sendFirebasePasswordReset(email) {
    const { auth, authMod } = await loadFirebaseAuth();
    if (!auth || !authMod) {
        throw new Error('Konfigurasi Firebase belum lengkap.');
    }
    await authMod.sendPasswordResetEmail(auth, email.trim());
}

export async function logoutFirebase() {
    if (!firebaseEnabled || !sdkPromise) return;
    try {
        const { auth, authMod } = await loadFirebaseAuth();
        if (auth && authMod) {
            await authMod.signOut(auth);
        }
    } catch {
        // Ignore signOut errors when no active Firebase client session exists
    }
}

export function mapFirebaseAuthError(error) {
    const code = error?.code || '';
    switch (code) {
        case 'auth/invalid-email':
            return 'Format alamat emel tidak sah.';
        case 'auth/user-disabled':
            return 'Akaun ini telah dinyahaktifkan.';
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
            return 'Emel atau kata laluan tidak sah.';
        case 'auth/email-already-in-use':
            return 'Alamat emel ini telah didaftarkan. Sila log masuk.';
        case 'auth/weak-password':
            return 'Kata laluan terlalu lemah. Sila gunakan sekurang-kurangnya 8 aksara.';
        case 'auth/popup-closed-by-user':
        case 'auth/cancelled-popup-request':
            return 'Tetingkap log masuk Google ditutup sebelum selesai.';
        case 'auth/popup-blocked':
            return 'Pelayar menyekat tetingkap pop-up Google. Sila benarkan pop-up dan cuba lagi.';
        case 'auth/unauthorized-domain':
            return 'Domain semasa belum dibenarkan dalam Firebase Console (Authorized Domains).';
        case 'auth/operation-not-allowed':
            return 'Kaedah log masuk ini belum diaktifkan dalam Firebase Authentication.';
        case 'auth/too-many-requests':
            return 'Terlalu banyak percubaan. Sila tunggu sebentar sebelum cuba lagi.';
        case 'auth/network-request-failed':
            return 'Ralat rangkaian semasa menghubungi Firebase. Sila semak sambungan internet.';
        default:
            return error?.message || 'Pengesahan Firebase gagal. Sila cuba lagi.';
    }
}
