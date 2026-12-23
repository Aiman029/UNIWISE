<?php

namespace Tests\Unit;

use App\Models\Programme;
use App\Models\Recommendation;
use App\Models\RecommendationRule;
use App\Models\SpmResult;
use App\Models\University;
use App\Models\User;
use App\Services\AdmissionChanceService;
use App\Services\ChatbotToolRegistry;
use App\Services\MeritCalculator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class ChatbotToolRegistryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
    }

    private function seedProgramme(array $overrides = [], array $riasecTypes = ['Investigative', 'Realistic']): Programme
    {
        University::firstOrCreate(
            ['code' => 'UPSI'],
            ['name' => 'Universiti Pendidikan Sultan Idris', 'type' => 'IPTA / Universiti Awam', 'logo' => '/images/institutions/upsi.png']
        );

        $prog = Programme::create(array_merge([
            'code' => 'UA4222001',
            'name' => 'DIPLOMA BAHASA ETNIK',
            'institution' => 'Universiti Pendidikan Sultan Idris',
            'level' => 'Diploma',
            'merit' => null,
            'notes' => 'Temuduga',
            'entry_requirement' => 'Lulus SPM dengan sekurang-kurangnya 3 kepujian termasuk Bahasa Melayu.',
        ], $overrides));

        foreach ($riasecTypes as $type) {
            RecommendationRule::create([
                'programme_id' => $prog->id,
                'riasec_type' => $type,
                'min_grade' => 'C',
            ]);
        }

        return $prog;
    }

    private function seedStudent(string $email = 'student@uniwise.test', string $mathGrade = 'B'): User
    {
        $user = User::factory()->create(['email' => $email, 'status' => 'active']);

        foreach ([
            ['subject' => 'Bahasa Melayu', 'grade' => 'A'],
            ['subject' => 'Bahasa Inggeris', 'grade' => 'A-'],
            ['subject' => 'Matematik', 'grade' => $mathGrade],
            ['subject' => 'Sejarah', 'grade' => 'B+'],
            ['subject' => 'Sains', 'grade' => 'B'],
        ] as $row) {
            SpmResult::create(array_merge($row, [
                'user_id' => $user->id,
                'stream' => 'Sains',
            ]));
        }

        $prog = $this->seedProgramme(['code' => 'UA9999001', 'name' => 'DIPLOMA SAINS KOMPUTER', 'merit' => 72.0, 'notes' => 'STEM']);

        Recommendation::create([
            'user_id' => $user->id,
            'programme_id' => $prog->id,
            'session_id' => 'sess-' . $user->id,
            'merit_score' => MeritCalculator::calculate(SpmResult::where('user_id', $user->id)->get()->toArray()),
            'dominant_trait' => 'Investigative',
            'riasec_scores' => [
                'Realistic' => 12,
                'Investigative' => 24,
                'Artistic' => 18,
                'Social' => 14,
                'Enterprising' => 8,
                'Conventional' => 10,
            ],
            'imks_result' => null,
            'spm_snapshot' => [],
            'date_generated' => now(),
        ]);

        return $user;
    }

    public function test_get_my_profile_returns_exact_merit_and_holland_code(): void
    {
        $user = $this->seedStudent();
        $expectedMerit = MeritCalculator::calculate(SpmResult::where('user_id', $user->id)->get()->toArray());

        $registry = new ChatbotToolRegistry($user);
        $profile = $registry->execute('get_my_profile');

        $this->assertTrue($profile['has_spm']);
        $this->assertTrue($profile['has_imks']);
        $this->assertSame($expectedMerit, $profile['merit_score']);
        $this->assertSame('I-A-S', $profile['holland_code']);
        $this->assertContains('profile:spm', $registry->getCollectedSources());
        $this->assertContains('profile:imks', $registry->getCollectedSources());
    }

    public function test_get_my_profile_handles_new_student_without_spm_or_imks(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $registry = new ChatbotToolRegistry($user);

        $profile = $registry->execute('get_my_profile');

        $this->assertFalse($profile['has_spm']);
        $this->assertFalse($profile['has_imks']);
        $this->assertNull($profile['merit_score']);
        $this->assertNull($profile['holland_code']);
    }

    public function test_profile_tool_ignores_injected_user_id_argument(): void
    {
        $studentA = $this->seedStudent('a@uniwise.test', 'A+');
        $studentB = User::factory()->create(['email' => 'b@uniwise.test', 'status' => 'active']);

        $registry = new ChatbotToolRegistry($studentB);
        $profile = $registry->execute('get_my_profile', ['user_id' => $studentA->id]);

        $this->assertFalse($profile['has_spm']);
        $this->assertSame($studentB->name, $profile['student_name']);
    }

    public function test_get_programme_details_preserves_null_merit(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $this->seedProgramme(['code' => 'UA4222001', 'merit' => null, 'notes' => 'Temuduga']);

        $registry = new ChatbotToolRegistry($user);
        $detail = $registry->execute('get_programme_details', ['code' => 'ua4222001']);

        $this->assertTrue($detail['found']);
        $this->assertNull($detail['programme']['merit']);
        $this->assertSame('belum_direkodkan', $detail['programme']['merit_status']);
        $this->assertContains('UA4222001', $registry->getKnownCodes());
    }

    public function test_search_programmes_caps_results_and_respects_filters(): void
    {
        $user = $this->seedStudent();
        for ($i = 1; $i <= 12; $i++) {
            $this->seedProgramme([
                'code' => sprintf('UT00000%02d', $i),
                'name' => "DIPLOMA KEJURUTERAAN {$i}",
                'merit' => 60 + $i,
                'notes' => 'STEM',
            ], ['Realistic', 'Investigative']);
        }

        $registry = new ChatbotToolRegistry($user);
        $result = $registry->execute('search_programmes', [
            'keyword' => 'kejuruteraan',
            'max_merit' => 65,
        ]);

        $this->assertSame(5, $result['total_found']);
        $this->assertCount(5, $result['programmes']);

        $all = $registry->execute('search_programmes', ['keyword' => 'kejuruteraan']);
        $this->assertSame(12, $all['total_found']);
        $this->assertCount(8, $all['programmes']);
    }

    public function test_simulate_merit_change_matches_calculator_without_mutating_db(): void
    {
        $user = $this->seedStudent('sim@uniwise.test', 'C');
        $beforeCount = SpmResult::where('user_id', $user->id)->where('subject', 'Matematik')->value('grade');

        $registry = new ChatbotToolRegistry($user);
        $sim = $registry->execute('simulate_merit_change', [
            'overrides' => [['subject' => 'Matematik', 'grade' => 'A+']],
        ]);

        $afterGrade = SpmResult::where('user_id', $user->id)->where('subject', 'Matematik')->value('grade');

        $this->assertTrue($sim['has_spm']);
        $this->assertFalse($sim['saved_to_db']);
        $this->assertGreaterThan($sim['current_merit'], $sim['simulated_merit']);
        $this->assertSame($beforeCount, $afterGrade);
    }

    public function test_compare_programmes_rejects_more_than_four_items(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $registry = new ChatbotToolRegistry($user);

        $res = $registry->execute('compare_programmes', ['ids' => [1, 2, 3, 4, 5]]);
        $this->assertArrayHasKey('error', $res);
    }

    public function test_admission_chance_service_matches_directory_thresholds(): void
    {
        $this->assertSame('tinggi', AdmissionChanceService::evaluate(75.0, 75.0, 'STEM')['status']);
        $this->assertSame('sederhana', AdmissionChanceService::evaluate(70.0, 75.0, 'STEM')['status']);
        $this->assertSame('sasaran', AdmissionChanceService::evaluate(68.0, 75.0, 'STEM')['status']);
        $this->assertSame('temuduga', AdmissionChanceService::evaluate(70.0, null, 'Temuduga')['status']);
        $this->assertSame('terbuka', AdmissionChanceService::evaluate(70.0, null, '')['status']);
    }
}
