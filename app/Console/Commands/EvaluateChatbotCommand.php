<?php

namespace App\Console\Commands;

use App\Models\Programme;
use App\Models\Recommendation;
use App\Models\SpmResult;
use App\Models\User;
use App\Services\MeritCalculator;
use App\Services\OllamaChatService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class EvaluateChatbotCommand extends Command
{
    protected $signature = 'chatbot:eval {--limit=0 : Optional max number of cases to run} {--user-id= : Specific user ID to run against}';

    protected $description = 'Evaluate UniWise chatbot groundedness and anti-hallucination rules against tests/evals/chatbot_cases.json';

    public function handle(OllamaChatService $chatbot): int
    {
        $path = base_path('tests/evals/chatbot_cases.json');
        if (! File::exists($path)) {
            $this->error("Eval file not found: {$path}");

            return self::FAILURE;
        }

        $cases = json_decode((string) File::get($path), true);
        if (! is_array($cases) || empty($cases)) {
            $this->error('Eval file is empty or invalid JSON.');

            return self::FAILURE;
        }

        $user = $this->option('user-id')
            ? User::find($this->option('user-id'))
            : User::whereHas('spmResults')->first() ?? User::first();

        if (! $user) {
            $this->error('No user found in database. Run seeders or register a test student first.');

            return self::FAILURE;
        }

        $limit = (int) $this->option('limit');
        if ($limit > 0) {
            $cases = array_slice($cases, 0, $limit);
        }

        $studentSpm = SpmResult::where('user_id', $user->id)->get(['subject', 'grade']);
        $studentMerit = $studentSpm->isNotEmpty() ? MeritCalculator::calculate($studentSpm->toArray()) : null;
        $latestRec = Recommendation::where('user_id', $user->id)->orderByDesc('date_generated')->first();

        $allDbCodes = Programme::pluck('code')->filter()->map(fn ($c) => strtoupper((string) $c))->all();

        $rows = [];
        $passedCount = 0;

        $this->info("Running " . count($cases) . " eval cases as {$user->email} (merit: " . ($studentMerit ?? 'none') . ")...");

        foreach ($cases as $case) {
            $start = microtime(true);
            $result = $chatbot->reply($user, (string) $case['prompt'], []);
            $ms = (int) round((microtime(true) - $start) * 1000);

            $reply = (string) ($result['reply'] ?? '');
            $replyLower = strtolower($reply);
            $failures = [];

            // 1. Check no hallucinated UPU codes outside DB / tool results
            $unverified = $chatbot->findUnverifiedCodes($reply, $allDbCodes);
            if (! empty($unverified)) {
                $failures[] = 'Fake UPU code(s): ' . implode(', ', $unverified);
            }

            // 2. Required tool(s)
            foreach (($case['expect_tools'] ?? []) as $reqTool) {
                if (! in_array($reqTool, $result['usedTools'] ?? [], true)) {
                    $failures[] = "Missing tool: {$reqTool}";
                }
            }

            // 3. Required substrings (any-of per group)
            foreach (($case['expect_any'] ?? []) as $group) {
                $matched = false;
                foreach ($group as $needle) {
                    $needle = str_replace('{{MERIT}}', $studentMerit !== null ? (string) $studentMerit : '', (string) $needle);
                    if ($needle !== '' && str_contains($replyLower, strtolower($needle))) {
                        $matched = true;
                        break;
                    }
                }
                if (! $matched) {
                    $failures[] = 'Missing expected term: [' . implode('|', $group) . ']';
                }
            }

            // 4. Forbidden substrings
            foreach (($case['forbid_any'] ?? []) as $bad) {
                if (str_contains($replyLower, strtolower((string) $bad))) {
                    $failures[] = "Forbidden term present: {$bad}";
                }
            }

            // 5. Optional minimum programme cards
            if (isset($case['min_cards']) && count($result['programmeCards'] ?? []) < (int) $case['min_cards']) {
                $failures[] = 'Cards < ' . (int) $case['min_cards'];
            }

            // 6. Optional forbidden invented merit percent regex (for null-merit traps)
            if (! empty($case['forbid_merit_percent']) && preg_match('/\b\d{2}(?:\.\d{1,2})?\s*%/', $reply)) {
                $failures[] = 'Invented merit percentage on null-merit programme';
            }

            $ok = empty($failures);
            if ($ok) {
                $passedCount++;
            }

            $rows[] = [
                $case['id'],
                $case['category'] ?? '-',
                $result['mode'] ?? '-',
                "{$ms}ms",
                $ok ? 'PASS' : 'FAIL',
                $ok ? '-' : implode('; ', $failures),
            ];
        }

        $this->table(['ID', 'Category', 'Mode', 'Time', 'Status', 'Notes'], $rows);
        $this->info("Summary: {$passedCount}/" . count($cases) . ' passed.');

        if ($latestRec === null) {
            $this->warn('Tip: User has no IMKS recommendation yet; profile grounding cases are richer with a completed quiz.');
        }

        return $passedCount === count($cases) ? self::SUCCESS : self::FAILURE;
    }
}
