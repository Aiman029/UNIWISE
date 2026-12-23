<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Anti-scraping rate limiter for directory browsing & filter reloads (45 req/min per IP/user)
        RateLimiter::for('directory-browse', function (Request $request) {
            $key = $request->user()?->id
                ? 'dir-browse-u:' . $request->user()->id
                : 'dir-browse-ip:' . $request->ip();

            return Limit::perMinute(45)->by($key);
        });

        // Stricter rate limiter for on-demand single-programme detail lookups (20 req/min per IP/user)
        RateLimiter::for('directory-detail', function (Request $request) {
            $key = $request->user()?->id
                ? 'dir-detail-u:' . $request->user()->id
                : 'dir-detail-ip:' . $request->ip();

            return Limit::perMinute(20)->by($key);
        });

        // Protect heavy RIASEC/IMKS 170-item submission writes from abuse (5 req/min per user)
        RateLimiter::for('riasec-submit', function (Request $request) {
            return Limit::perMinute(5)->by('riasec-submit:' . ($request->user()?->id ?? $request->ip()));
        });

        // Protect profile & SPM form mutations (15 req/min per user)
        RateLimiter::for('student-write', function (Request $request) {
            return Limit::perMinute(15)->by('student-write:' . ($request->user()?->id ?? $request->ip()));
        });

        // Protect local LLM chatbot endpoint from rapid bursts (12 req/min + 120/day per user)
        RateLimiter::for('chatbot', function (Request $request) {
            $key = 'chatbot:' . ($request->user()?->id ?? $request->ip());

            return [
                Limit::perMinute(12)->by($key),
                Limit::perDay(120)->by($key . ':day'),
            ];
        });
    }
}
