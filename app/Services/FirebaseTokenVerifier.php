<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use RuntimeException;

class FirebaseTokenVerifier
{
    private const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
    private const CACHE_KEY = 'firebase_public_x509_certs';

    /**
     * Verify a Firebase ID Token (RS256 JWT) and return normalized claims.
     *
     * @return array{
     *     uid: string,
     *     email: string,
     *     email_verified: bool,
     *     name: ?string,
     *     picture: ?string,
     *     provider: string
     * }
     */
    public function verify(string $idToken): array
    {
        $projectId = (string) config('services.firebase.project_id');
        if ($projectId === '') {
            throw new RuntimeException('Firebase project ID is not configured.');
        }

        $parts = explode('.', $idToken);
        if (count($parts) !== 3) {
            throw new InvalidArgumentException('Format token Firebase tidak sah.');
        }

        [$headerB64, $payloadB64, $signatureB64] = $parts;

        $header = json_decode($this->base64UrlDecode($headerB64), true);
        $payload = json_decode($this->base64UrlDecode($payloadB64), true);
        $signature = $this->base64UrlDecode($signatureB64);

        if (! is_array($header) || ! is_array($payload) || $signature === '') {
            throw new InvalidArgumentException('Kandungan token Firebase tidak sah.');
        }

        if (($header['alg'] ?? null) !== 'RS256' || empty($header['kid'])) {
            throw new InvalidArgumentException('Algoritma atau kunci token Firebase tidak disokong.');
        }

        $certPem = $this->resolveCertificate((string) $header['kid']);
        $publicKey = openssl_pkey_get_public($certPem);
        if ($publicKey === false) {
            throw new RuntimeException('Gagal membaca sijil awam Firebase.');
        }

        $verified = openssl_verify(
            "{$headerB64}.{$payloadB64}",
            $signature,
            $publicKey,
            OPENSSL_ALGO_SHA256
        );

        if ($verified !== 1) {
            throw new InvalidArgumentException('Tandatangan token Firebase tidak sah.');
        }

        $now = time();
        $skew = 300;
        $expectedIssuer = "https://securetoken.google.com/{$projectId}";

        if (($payload['aud'] ?? null) !== $projectId) {
            throw new InvalidArgumentException('Sasaran projek token Firebase tidak sepadan.');
        }

        if (($payload['iss'] ?? null) !== $expectedIssuer) {
            throw new InvalidArgumentException('Pengeluar token Firebase tidak sah.');
        }

        if ((int) ($payload['exp'] ?? 0) <= $now) {
            throw new InvalidArgumentException('Sesi token Firebase telah tamat tempoh. Sila cuba lagi.');
        }

        if ((int) ($payload['iat'] ?? 0) > ($now + $skew)) {
            throw new InvalidArgumentException('Masa pengeluaran token Firebase tidak sah.');
        }

        $sub = (string) ($payload['sub'] ?? '');
        if ($sub === '' || strlen($sub) > 128) {
            throw new InvalidArgumentException('ID pengguna Firebase tidak sah.');
        }

        $email = strtolower(trim((string) ($payload['email'] ?? '')));
        if ($email === '') {
            throw new InvalidArgumentException('Akaun Firebase tidak mempunyai alamat emel yang sah.');
        }

        $signInProvider = (string) ($payload['firebase']['sign_in_provider'] ?? 'firebase');

        return [
            'uid' => $sub,
            'email' => $email,
            'email_verified' => (bool) ($payload['email_verified'] ?? false),
            'name' => isset($payload['name']) && is_string($payload['name']) ? trim($payload['name']) : null,
            'picture' => isset($payload['picture']) && is_string($payload['picture']) ? trim($payload['picture']) : null,
            'provider' => $signInProvider === 'google.com' ? 'google' : 'firebase',
        ];
    }

    private function resolveCertificate(string $kid): string
    {
        $certs = Cache::get(self::CACHE_KEY);
        if (! is_array($certs) || ! isset($certs[$kid])) {
            $certs = $this->fetchAndCacheCertificates();
        }

        if (! isset($certs[$kid])) {
            throw new InvalidArgumentException('Kunci pengesahan token Firebase tidak ditemui.');
        }

        return (string) $certs[$kid];
    }

    /**
     * @return array<string, string>
     */
    private function fetchAndCacheCertificates(): array
    {
        $response = Http::timeout(10)->get(self::CERTS_URL);

        if (! $response->successful()) {
            throw new RuntimeException('Gagal mendapatkan sijil pengesahan Firebase daripada Google.');
        }

        $certs = $response->json();
        if (! is_array($certs) || $certs === []) {
            throw new RuntimeException('Senarai sijil awam Firebase kosong.');
        }

        $ttl = 3600;
        $cacheControl = (string) $response->header('Cache-Control');
        if (preg_match('/max-age=(\d+)/', $cacheControl, $matches)) {
            $ttl = max(60, (int) $matches[1]);
        }

        Cache::put(self::CACHE_KEY, $certs, $ttl);

        return $certs;
    }

    private function base64UrlDecode(string $input): string
    {
        $remainder = strlen($input) % 4;
        if ($remainder > 0) {
            $input .= str_repeat('=', 4 - $remainder);
        }

        $decoded = base64_decode(strtr($input, '-_', '+/'), true);

        return $decoded === false ? '' : $decoded;
    }
}
