<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\FirebaseTokenVerifier;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class FirebaseAuthController extends Controller
{
    /**
     * Allowed external avatar hosts for Firebase/Google profile pictures.
     *
     * @var array<int, string>
     */
    private const TRUSTED_AVATAR_HOSTS = [
        'lh3.googleusercontent.com',
        'lh4.googleusercontent.com',
        'lh5.googleusercontent.com',
        'lh6.googleusercontent.com',
    ];

    public function __invoke(Request $request, FirebaseTokenVerifier $verifier): RedirectResponse
    {
        $validated = $request->validate([
            'id_token' => 'required|string',
            'name' => 'nullable|string|max:255',
            'remember' => 'nullable|boolean',
        ]);

        try {
            $claims = $verifier->verify($validated['id_token']);
        } catch (Throwable $e) {
            return back()->withErrors([
                'email' => $e->getMessage() ?: 'Pengesahan Firebase gagal. Sila cuba lagi.',
            ]);
        }

        if (! $claims['email_verified']) {
            return back()->withErrors([
                'email' => 'Akaun belum disahkan. Sila klik pautan pengesahan yang dihantar ke emel anda sebelum log masuk.',
            ]);
        }

        $safePicture = $this->sanitizePictureUrl($claims['picture'] ?? null);

        $user = User::query()
            ->where('firebase_uid', $claims['uid'])
            ->orWhere('email', $claims['email'])
            ->first();

        if ($user) {
            // Prevent automatic external OAuth/Firebase sign-in or linking onto privileged administrator accounts
            if ($user->role === 'admin') {
                Log::warning('Blocked Firebase login attempt against admin account.', [
                    'email' => $user->email,
                    'ip' => $request->ip(),
                ]);

                return back()->withErrors([
                    'email' => 'Akaun pentadbir mesti log masuk menggunakan kata laluan rasmi sistem.',
                ]);
            }

            if ($user->status !== 'active') {
                return back()->withErrors([
                    'email' => 'Account Deactivated. Sila hubungi pentadbir sistem.',
                ]);
            }

            $updates = [];
            if (! $user->firebase_uid) {
                $updates['firebase_uid'] = $claims['uid'];
            }
            if ($user->auth_provider === 'local' || ! $user->auth_provider) {
                $updates['auth_provider'] = $claims['provider'];
            }
            if ($claims['email_verified'] && ! $user->email_verified_at) {
                $updates['email_verified_at'] = now();
            }
            if (! $user->avatar && $safePicture) {
                $updates['avatar'] = $safePicture;
            }
            if ($updates !== []) {
                $user->forceFill($updates)->save();
            }
        } else {
            $fallbackName = trim((string) ($validated['name'] ?? ''))
                ?: ($claims['name'] ?: Str::before($claims['email'], '@'));

            $user = new User([
                'firebase_uid' => $claims['uid'],
                'name' => $fallbackName,
                'email' => $claims['email'],
                'password' => Hash::make(Str::random(40)),
                'auth_provider' => $claims['provider'],
                'avatar' => $safePicture,
            ]);
            $user->forceFill([
                'role' => 'user',
                'status' => 'active',
                'email_verified_at' => $claims['email_verified'] ? now() : null,
            ])->save();

            event(new Registered($user));
        }

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return redirect()->route('dashboard');
    }

    private function sanitizePictureUrl(?string $url): ?string
    {
        if (! $url || ! filter_var($url, FILTER_VALIDATE_URL)) {
            return null;
        }

        $parsed = parse_url($url);
        if (($parsed['scheme'] ?? '') !== 'https') {
            return null;
        }

        $host = strtolower((string) ($parsed['host'] ?? ''));
        if (! in_array($host, self::TRUSTED_AVATAR_HOSTS, true)) {
            return null;
        }

        return $url;
    }
}
