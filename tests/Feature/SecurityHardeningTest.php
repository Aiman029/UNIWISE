<?php

namespace Tests\Feature;

use App\Models\RiasecQuestion;
use App\Models\SpmResult;
use App\Models\User;
use App\Services\FirebaseTokenVerifier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_global_http_security_headers_are_present(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertHeader('X-Frame-Options', 'DENY');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

        $csp = (string) $response->headers->get('Content-Security-Policy');
        $this->assertStringContainsString("default-src 'self'", $csp);
        $this->assertStringContainsString("frame-ancestors 'none'", $csp);
        $this->assertStringContainsString("object-src 'none'", $csp);
        $this->assertStringContainsString('https://apis.google.com', $csp);
    }

    public function test_deactivated_user_is_immediately_logged_out_on_authenticated_routes(): void
    {
        $user = User::factory()->create(['role' => 'user', 'status' => 'deactivated']);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_user_model_prevents_mass_assignment_of_role_and_status(): void
    {
        $user = new User([
            'name' => 'Student Attempt',
            'email' => 'student-mass@example.com',
            'password' => Hash::make('StrongPass123'),
            'role' => 'admin',
            'status' => 'deactivated',
        ]);
        $user->save();

        $fresh = $user->fresh();
        $this->assertNotEquals('admin', $fresh->role);
        $this->assertEquals('active', $fresh->status);
    }

    public function test_profile_update_rejects_weak_six_char_password(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('OldPass123'),
            'role' => 'user',
            'status' => 'active',
        ]);

        $response = $this->actingAs($user)->post('/profile', [
            'name' => $user->name,
            'current_password' => 'OldPass123',
            'new_password' => '123456',
            'new_password_confirmation' => '123456',
        ]);

        $response->assertSessionHasErrors('new_password');
    }

    public function test_riasec_quiz_does_not_leak_internal_scoring_keys(): void
    {
        $user = User::factory()->create(['role' => 'user', 'status' => 'active']);
        SpmResult::create([
            'user_id' => $user->id,
            'stream' => 'STEM A (Fizik, Kimia, Matematik Tambahan)',
            'subject' => 'Bahasa Melayu',
            'grade' => 'A',
        ]);

        RiasecQuestion::create([
            'question_number' => 1,
            'section' => 'A',
            'cluster_index' => 1,
            'cluster_code' => 'PPR-R',
            'cluster_name' => 'Pertanian, Perhutanan & Perikanan',
            'holland_code' => 'R',
            'category' => 'Realistic',
            'question_text' => 'Bekerja di ladang moden dan mengendalikan mesin pertanian.',
        ]);

        $response = $this->actingAs($user)->get('/riasec/quiz');

        $response->assertStatus(200)->assertInertia(fn (Assert $page) => $page
            ->component('Riasec/Quiz')
            ->has('questions', 1)
            ->where('questions.0.question_number', 1)
            ->where('questions.0.section', 'A')
            ->missing('questions.0.category')
            ->missing('questions.0.cluster_code')
            ->missing('questions.0.cluster_name')
            ->missing('questions.0.holland_code')
        );
    }

    public function test_spm_submission_rejects_unrecognized_subjects_and_excessive_rows(): void
    {
        $user = User::factory()->create(['role' => 'user', 'status' => 'active']);

        $response = $this->actingAs($user)->post('/spm-results', [
            'stream' => 'STEM A (Fizik, Kimia, Matematik Tambahan)',
            'results' => [
                ['subject' => 'Bahasa Melayu', 'grade' => 'A'],
                ['subject' => 'Bahasa Inggeris', 'grade' => 'A'],
                ['subject' => 'Matematik', 'grade' => 'A'],
                ['subject' => 'Sejarah', 'grade' => 'A'],
                ['subject' => 'Subjek Palsu HACKED', 'grade' => 'A+'],
            ],
        ]);

        $response->assertSessionHasErrors('results.4.subject');
    }

    public function test_firebase_auth_blocks_auto_login_into_admin_accounts(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@uniwise.com',
            'role' => 'admin',
            'status' => 'active',
        ]);

        $mockVerifier = Mockery::mock(FirebaseTokenVerifier::class);
        $mockVerifier->shouldReceive('verify')->once()->andReturn([
            'uid' => 'firebase-uid-attacker-123',
            'email' => $admin->email,
            'email_verified' => true,
            'name' => 'Attacker',
            'picture' => 'https://evil.example.com/pwn.png',
            'provider' => 'google',
        ]);
        $this->app->instance(FirebaseTokenVerifier::class, $mockVerifier);

        $response = $this->post('/auth/firebase', [
            'id_token' => 'fake-verified-token',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
        $this->assertNull($admin->fresh()->firebase_uid);
    }

    public function test_profile_update_blocks_local_password_change_for_firebase_accounts(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('OldPass123'),
            'auth_provider' => 'firebase',
            'role' => 'user',
            'status' => 'active',
        ]);

        $response = $this->actingAs($user)->post('/profile', [
            'name' => $user->name,
            'current_password' => 'OldPass123',
            'new_password' => 'NewPass456',
            'new_password_confirmation' => 'NewPass456',
        ]);

        $response->assertSessionHasErrors('current_password');
    }
}
