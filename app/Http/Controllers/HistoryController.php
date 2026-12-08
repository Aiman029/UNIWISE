<?php

namespace App\Http\Controllers;

use App\Models\Programme;
use App\Models\Recommendation;
use App\Services\RiasecMatcher;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;

        // Group past recommendations by session_id and include IMKS Holland code display
        $sessions = Recommendation::where('user_id', $userId)
            ->whereNotNull('session_id')
            ->orderBy('date_generated', 'desc')
            ->orderBy('id', 'asc')
            ->get()
            ->unique('session_id')
            ->values()
            ->map(function (Recommendation $rec) {
                $imks = $rec->imks_result;
                $hollandDisplay = is_array($imks) ? ($imks['holland_code_display'] ?? null) : null;

                return [
                    'session_id' => $rec->session_id,
                    'merit_score' => $rec->merit_score,
                    'dominant_trait' => $rec->dominant_trait,
                    'holland_code_display' => $hollandDisplay,
                    'date_generated' => $rec->date_generated,
                ];
            });

        return Inertia::render('History/Index', [
            'history' => $sessions,
        ]);
    }

    public function show(Request $request, string $sessionId): Response
    {
        $userId = $request->user()->id;

        $recs = Recommendation::with(['programme.rules' => fn ($q) => $q->orderBy('id')])
            ->where('user_id', $userId)
            ->where('session_id', $sessionId)
            ->orderBy('id')
            ->get();

        abort_if($recs->isEmpty(), 404);

        $first = $recs->first();
        $dominant = $first->dominant_trait;
        $scores = $first->riasec_scores ?? [];
        $imksResult = $first->imks_result ?? null;
        $meritScore = $first->merit_score ?? 0;
        $spmResults = $first->spm_snapshot ?? [];

        $rankingScores = $imksResult['exact_category_scores'] ?? $scores;
        $topTraits = RiasecMatcher::getTopTraitSummaries($rankingScores, 3, $scores);
        $topTraitNames = array_column($topTraits, 'trait');

        $programmes = $recs->pluck('programme')
            ->filter()
            ->unique('id')
            ->map(fn (Programme $prog) => RiasecMatcher::enrichProgramme($prog, $topTraitNames))
            ->values();

        return Inertia::render('History/Show', [
            'sessionId' => $sessionId,
            'dateGenerated' => $first->date_generated?->format('d M Y, h:i A') ?? '',
            'meritScore' => $meritScore,
            'dominantTrait' => $dominant,
            'topTraits' => $topTraits,
            'traitInfo' => RiasecController::TRAIT_DESCRIPTIONS[$dominant] ?? [
                'name' => strtoupper($dominant),
                'tagline' => 'Profil Personaliti',
                'description' => 'Rekod penilaian terdahulu.',
            ],
            'riasecScores' => $scores,
            'imksResult' => $imksResult,
            'spmResults' => $spmResults,
            'programmes' => $programmes,
        ]);
    }
}
