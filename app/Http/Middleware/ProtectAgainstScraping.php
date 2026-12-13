<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ProtectAgainstScraping
{
    /**
     * Common automated scraper, headless browser, and CLI HTTP client signatures.
     *
     * @var array<int, string>
     */
    private const BLOCKED_UA_PATTERNS = [
        'curl/',
        'wget/',
        'python-requests',
        'python-urllib',
        'aiohttp',
        'httpx',
        'scrapy',
        'go-http-client',
        'java/',
        'apache-httpclient',
        'okhttp',
        'node-fetch',
        'undici',
        'axios/',
        'libwww-perl',
        'mechanize',
        'phantomjs',
        'headlesschrome',
        'puppeteer',
        'playwright',
        'selenium',
        'webdriver',
        'httrack',
        'gptbot',
        'ccbot',
        'claudebot',
        'bytespider',
        'petalbot',
        'semrushbot',
        'ahrefsbot',
        'mj12bot',
        'dotbot',
        'postmanruntime',
        'insomnia',
    ];

    /**
     * Handle an incoming request.
     *
     * @param  string  $mode  'page' for directory pages, 'xhr' for on-demand detail endpoints
     */
    public function handle(Request $request, Closure $next, string $mode = 'page'): Response
    {
        $userAgent = strtolower(trim((string) $request->userAgent()));

        // Block empty User-Agent or known automated scrapers / headless bots
        if ($userAgent === '' || $this->isBlockedUserAgent($userAgent)) {
            return $this->deny($request, 'Automated access is not permitted.');
        }

        // For on-demand detail JSON endpoints, require same-origin XHR/fetch from an active browser session
        if ($mode === 'xhr') {
            $isAjax = $request->ajax()
                || strtolower((string) $request->header('X-Requested-With')) === 'xmlhttprequest'
                || $request->header('X-Inertia') !== null;

            if (!$isAjax) {
                return $this->deny($request, 'Direct endpoint access is restricted.');
            }

            $secFetchSite = strtolower((string) $request->header('Sec-Fetch-Site'));
            if ($secFetchSite !== '' && !in_array($secFetchSite, ['same-origin', 'same-site'], true)) {
                return $this->deny($request, 'Cross-site data harvesting is blocked.');
            }
        }

        /** @var Response $response */
        $response = $next($request);

        // Discourage search engine indexing, caching, and web-archive scraping of catalogue data
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        if ($mode === 'xhr') {
            $response->headers->set('Cache-Control', 'private, no-store, max-age=0');
        }

        return $response;
    }

    private function isBlockedUserAgent(string $userAgent): bool
    {
        foreach (self::BLOCKED_UA_PATTERNS as $pattern) {
            if (str_contains($userAgent, $pattern)) {
                return true;
            }
        }

        return false;
    }

    private function deny(Request $request, string $message): Response
    {
        if ($request->expectsJson() || $request->ajax()) {
            return response()->json(['message' => $message], 403);
        }

        abort(403, $message);
    }
}
