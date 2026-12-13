<?php

namespace Tests\Feature;

use App\Models\Programme;
use App\Models\University;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DirectoryAntiScrapeTest extends TestCase
{
    use RefreshDatabase;

    private const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36';

    private function seedSampleProgrammes(int $count = 20): void
    {
        University::create([
            'code' => 'UM',
            'name' => 'Universiti Malaya',
            'type' => 'IPTA / Universiti Awam',
            'logo' => '/images/institutions/um.png',
        ]);

        for ($i = 1; $i <= $count; $i++) {
            Programme::create([
                'code' => sprintf('UM000%04d', $i),
                'name' => "DIPLOMA SAINS KOMPUTER {$i}",
                'institution' => 'Universiti Malaya',
                'level' => 'Diploma',
                'merit' => 75.50,
                'notes' => 'STEM',
                'entry_requirement' => 'Lulus SPM dengan 5 kepujian termasuk Matematik.',
            ]);
        }
    }

    public function test_blocks_automated_scraper_user_agents(): void
    {
        foreach (['curl/8.4.0', 'python-requests/2.31.0', 'Scrapy/2.11', 'HeadlessChrome/120.0', ''] as $ua) {
            $response = $this->withHeaders(['User-Agent' => $ua])->get('/directory');
            $response->assertStatus(403);
        }
    }

    public function test_paginates_directory_and_omits_entry_requirement_from_list(): void
    {
        $this->seedSampleProgrammes(20);

        $response = $this->withHeaders(['User-Agent' => self::BROWSER_UA])
            ->get('/directory?per_page=999');

        $response->assertStatus(200);
        $response->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');

        $response->assertInertia(fn (Assert $page) => $page
            ->component('Directory/Index')
            ->has('programmes', 12)
            ->where('pagination.total', 20)
            ->where('pagination.last_page', 2)
            ->missing('programmes.0.entry_requirement')
            ->missing('programmes.0.rules')
        );
    }

    public function test_detail_endpoint_blocks_direct_non_xhr_and_allows_browser_xhr(): void
    {
        $this->seedSampleProgrammes(1);
        $programme = Programme::firstOrFail();

        // Direct non-XHR access must be blocked
        $direct = $this->withHeaders(['User-Agent' => self::BROWSER_UA])
            ->get("/directory/programme/{$programme->id}");
        $direct->assertStatus(403);

        // Legitimate same-origin browser XHR request succeeds
        $xhr = $this->withHeaders([
            'User-Agent' => self::BROWSER_UA,
            'X-Requested-With' => 'XMLHttpRequest',
            'Accept' => 'application/json',
        ])->get("/directory/programme/{$programme->id}");

        $xhr->assertStatus(200);
        $xhr->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
        $xhr->assertJson([
            'id' => $programme->id,
            'code' => $programme->code,
            'entry_requirement' => 'Lulus SPM dengan 5 kepujian termasuk Matematik.',
        ]);
    }
}
