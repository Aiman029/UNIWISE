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
use Illuminate\Support\Str;
use Throwable;

class FirebaseAuthController extends Controller
{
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

        $user = User::query()
            ->where('firebase_uid', $claims['uid'])
            ->orWhere('email', $claims['email'])
            ->first();

        if ($user) {
            if ($user->status === 'deactivated') {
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
            if (! $user->avatar && $claims['picture']) {
                $updates['avatar'] = $claims['picture'];
            }
            if ($updates !== []) {
                $user->update($updates);
            }
        } else {
            $fallbackName = trim((string) ($validated['name'] ?? ''))
                ?: ($claims['name'] ?: Str::before($claims['email'], '@'));

            $user = User::create([
                'firebase_uid' => $claims['uid'],
                'name' => $fallbackName,
                'email' => $claims['email'],
                'password' => Hash::make(Str::random(40)),
                'auth_provider' => $claims['provider'],
                'role' => 'user',
                'status' => 'active',
                'avatar' => $claims['picture'],
                'email_verified_at' => $claims['email_verified'] ? now() : null,
            ]);

            event(new Registered($user));
        }

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return $user->role === 'admin'
            ? redirect()->route('admin.dashboard')
            : redirect()->route('dashboard');
    }
}
