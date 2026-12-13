<?php

namespace App\Http\Controllers;

use App\Models\Programme;
use App\Models\Recommendation;
use App\Models\SpmResult;
use App\Models\University;
use App\Services\MeritCalculator;
use App\Services\RiasecMatcher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class DirectoryController extends Controller
{
    /**
     * Display course and university explorer directory with server-side pagination
     * and minimal field projection to prevent bulk dataset scraping.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $userMeritScore = null;
        $userTopTraits = [];

        if ($user) {
            $spmRecords = SpmResult::where('user_id', $user->id)->get();
            if ($spmRecords->isNotEmpty()) {
                $userMeritScore = MeritCalculator::calculate($spmRecords->toArray());
            }

            $latestRec = Recommendation::where('user_id', $user->id)
                ->whereNotNull('riasec_scores')
                ->orderBy('date_generated', 'desc')
                ->first();

            if ($latestRec && !empty($latestRec->riasec_scores)) {
                $rankingScores = $latestRec->imks_result['exact_category_scores'] ?? $latestRec->riasec_scores;
                $userTopTraits = RiasecMatcher::getTopTraitSummaries($rankingScores, 3, $latestRec->riasec_scores);
            }
        }

        $userTopTraitNames = array_column($userTopTraits, 'trait');

        // Sanitize & clamp query parameters
        $searchQuery = trim((string) $request->query('q', ''));
        $selectedInst = (string) $request->query('inst', 'all');
        $selectedLevel = (string) $request->query('level', 'all');
        $selectedTag = (string) $request->query('tag', 'all');
        $selectedRiasec = (string) $request->query('riasec', 'all');
        $selectedChance = (string) $request->query('chance', 'all');
        $viewMode = $request->query('view') === 'ledger' ? 'ledger' : 'grid';

        // Optional simulated merit ("What-If" slider: 35..100)
        $simMeritRaw = $request->query('sim_merit');
        $simulatedMerit = is_numeric($simMeritRaw)
            ? max(35.0, min(100.0, round((float) $simMeritRaw, 1)))
            : null;
        $effectiveMerit = $simulatedMerit ?? $userMeritScore;

        // Optional saved shortlist ID filter (capped at 12 UPU choices)
        $savedRaw = trim((string) $request->query('saved', ''));
        $savedIds = [];
        if ($savedRaw !== '') {
            $savedIds = array_slice(
                array_values(array_filter(array_map('intval', explode(',', $savedRaw)), fn ($id) => $id > 0)),
                0,
                12
            );
        }

        $defaultSort = !empty($userTopTraitNames)
            ? 'riasec_desc'
            : ($effectiveMerit !== null ? 'chance_desc' : 'merit_desc');
        $selectedSort = (string) $request->query('sort', $defaultSort);
        if (!in_array($selectedSort, ['riasec_desc', 'chance_desc', 'merit_desc', 'merit_asc', 'name_asc', 'code_asc'], true)) {
            $selectedSort = $defaultSort;
        }

        // Load institutions & base catalogue from 1-hour cache (flushed automatically on Admin CRUD)
        $universities = Cache::remember('directory_universities_v1', 3600, function () {
            return University::orderBy('name')->get(['id', 'code', 'name', 'type', 'logo']);
        });

        $uniCodeByName = [];
        foreach ($universities as $u) {
            $uniCodeByName[strtolower(trim($u->name))] = strtolower(trim($u->code));
        }

        $baseCatalog = Cache::remember('directory_catalog_v1', 3600, function () {
            return Programme::with(['rules' => fn ($q) => $q->orderBy('id')])
                ->orderBy('institution')
                ->orderBy('name')
                ->get(['id', 'code', 'name', 'institution', 'level', 'merit', 'notes'])
                ->map(function (Programme $prog) {
                    $progTraits = $prog->getOrderedRiasecTypes();

                    return [
                        'id' => $prog->id,
                        'code' => $prog->code,
                        'name' => $prog->name,
                        'institution' => $prog->institution,
                        'level' => $prog->level,
                        'merit' => $prog->merit !== null ? (float) $prog->merit : null,
                        'notes' => $prog->notes,
                        'riasec_types' => $progTraits,
                        'riasec_type' => $progTraits[0] ?? null,
                        'sub_riasec_type' => array_slice($progTraits, 1),
                        'is_stem' => $prog->notes && stripos($prog->notes, 'stem') !== false,
                        'is_tvet' => $prog->notes && stripos($prog->notes, 'tvet') !== false,
                        'is_interview' => $prog->notes && stripos($prog->notes, 'temuduga') !== false,
                    ];
                })
                ->all();
        });

        // Attach per-request student RIASEC match & merit admission chance in fast PHP memory
        $allProgrammes = collect($baseCatalog)->map(function (array $item) use ($userTopTraitNames, $effectiveMerit, $uniCodeByName) {
            $progTraits = $item['riasec_types'];
            $riasecMatch = null;

            if (!empty($userTopTraitNames) && !empty($progTraits)) {
                $matchedTraits = array_values(array_intersect($progTraits, $userTopTraitNames));
                $riasecMatch = [
                    'matched_traits' => $matchedTraits,
                    'matched_count' => count($matchedTraits),
                    'total_traits' => count($progTraits),
                    'score' => RiasecMatcher::scoreMatch($progTraits, $userTopTraitNames),
                    'is_full_match' => count($matchedTraits) === count($progTraits),
                    'primary_matched' => in_array($progTraits[0], $userTopTraitNames, true),
                ];
            }

            $chanceMeta = $effectiveMerit !== null
                ? $this->evaluateAdmissionChance($effectiveMerit, $item['merit'], $item['notes'])
                : null;

            $item['uni_code'] = $uniCodeByName[strtolower(trim((string) $item['institution']))] ?? '';
            $item['riasec_match'] = $riasecMatch;
            $item['chance'] = $chanceMeta;

            return $item;
        });

        $totalCatalogCount = $allProgrammes->count();

        // Filter predicate for all non-institution criteria (used for live university crest counts)
        $matchesNonInst = function (array $p) use (
            $savedIds,
            $searchQuery,
            $selectedLevel,
            $selectedTag,
            $selectedRiasec,
            $selectedChance,
            $effectiveMerit,
            $userTopTraitNames
        ): bool {
            if (!empty($savedIds) && !in_array($p['id'], $savedIds, true)) {
                return false;
            }

            if ($searchQuery !== '') {
                $q = strtolower($searchQuery);
                $match = str_contains(strtolower((string) $p['name']), $q)
                    || str_contains(strtolower((string) $p['code']), $q)
                    || str_contains(strtolower((string) $p['institution']), $q)
                    || str_contains((string) $p['uni_code'], $q);
                if (!$match) {
                    return false;
                }
            }

            if ($selectedLevel !== 'all' && $p['level'] !== $selectedLevel) {
                return false;
            }

            if ($selectedTag !== 'all') {
                if ($selectedTag === 'stem' && !$p['is_stem']) {
                    return false;
                }
                if ($selectedTag === 'tvet' && !$p['is_tvet']) {
                    return false;
                }
                if ($selectedTag === 'temuduga' && !$p['is_interview']) {
                    return false;
                }
            }

            if ($selectedRiasec !== 'all') {
                if ($selectedRiasec === 'my_top') {
                    $overlap = array_intersect($p['riasec_types'], $userTopTraitNames);
                    $required = count($userTopTraitNames) >= 2 ? 2 : 1;
                    if (count($overlap) < $required) {
                        return false;
                    }
                } elseif (!in_array($selectedRiasec, $p['riasec_types'], true)) {
                    return false;
                }
            }

            if ($effectiveMerit !== null && $selectedChance !== 'all') {
                $status = $p['chance']['status'] ?? null;
                if ($selectedChance === 'tinggi' && $status !== 'tinggi') {
                    return false;
                }
                if ($selectedChance === 'sederhana' && $status !== 'sederhana') {
                    return false;
                }
                if ($selectedChance === 'sasaran' && $status !== 'sasaran') {
                    return false;
                }
                if ($selectedChance === 'temuduga' && !in_array($status, ['temuduga', 'terbuka'], true)) {
                    return false;
                }
            }

            return true;
        };

        // Compute live match counts per institution
        $instMatchCounts = [];
        $instTotalCounts = [];
        foreach ($allProgrammes as $p) {
            $instName = trim((string) $p['institution']);
            $instTotalCounts[$instName] = ($instTotalCounts[$instName] ?? 0) + 1;
            if ($matchesNonInst($p)) {
                $instMatchCounts[$instName] = ($instMatchCounts[$instName] ?? 0) + 1;
            }
        }

        $universitiesPayload = $universities->map(function (University $u) use ($instMatchCounts, $instTotalCounts) {
            return [
                'id' => $u->id,
                'code' => $u->code,
                'name' => $u->name,
                'type' => $u->type,
                'logo' => $u->logo,
                'matchCount' => $instMatchCounts[$u->name] ?? 0,
                'totalCount' => $instTotalCounts[$u->name] ?? 0,
            ];
        })->sort(function ($a, $b) {
            if ($b['totalCount'] !== $a['totalCount']) {
                return $b['totalCount'] <=> $a['totalCount'];
            }

            return strcmp($a['code'], $b['code']);
        })->values();

        // Compute facet counts within current Institution + Search + Saved scope
        $facetBase = $allProgrammes->filter(function (array $p) use ($selectedInst, $savedIds, $searchQuery) {
            if ($selectedInst !== 'all' && $p['institution'] !== $selectedInst) {
                return false;
            }
            if (!empty($savedIds) && !in_array($p['id'], $savedIds, true)) {
                return false;
            }
            if ($searchQuery !== '') {
                $q = strtolower($searchQuery);
                if (
                    !str_contains(strtolower((string) $p['name']), $q)
                    && !str_contains(strtolower((string) $p['code']), $q)
                    && !str_contains(strtolower((string) $p['institution']), $q)
                    && !str_contains((string) $p['uni_code'], $q)
                ) {
                    return false;
                }
            }

            return true;
        });

        $facetCounts = [
            'all' => $facetBase->count(),
            'Diploma' => $facetBase->where('level', 'Diploma')->count(),
            'Foundation' => $facetBase->where('level', 'Foundation')->count(),
            'Certificate' => $facetBase->where('level', 'Certificate')->count(),
            'stem' => $facetBase->where('is_stem', true)->count(),
            'tvet' => $facetBase->where('is_tvet', true)->count(),
            'temuduga' => $facetBase->where('is_interview', true)->count(),
            'tinggi' => $facetBase->filter(fn ($p) => ($p['chance']['status'] ?? null) === 'tinggi')->count(),
        ];

        // Final filtered list
        $filtered = $allProgrammes->filter(function (array $p) use ($selectedInst, $matchesNonInst) {
            if ($selectedInst !== 'all' && $p['institution'] !== $selectedInst) {
                return false;
            }

            return $matchesNonInst($p);
        })->values()->all();

        // Server-side sorting
        usort($filtered, function (array $a, array $b) use ($selectedSort, $userTopTraitNames, $effectiveMerit) {
            if ($selectedSort === 'riasec_desc' && !empty($userTopTraitNames)) {
                $diff = ($b['riasec_match']['score'] ?? 0) <=> ($a['riasec_match']['score'] ?? 0);
                if ($diff !== 0) {
                    return $diff;
                }
            }
            if ($selectedSort === 'chance_desc' && $effectiveMerit !== null) {
                $pDiff = ($a['chance']['priority'] ?? 9) <=> ($b['chance']['priority'] ?? 9);
                if ($pDiff !== 0) {
                    return $pDiff;
                }

                return ($b['chance']['scoreDiff'] ?? -999) <=> ($a['chance']['scoreDiff'] ?? -999);
            }
            if ($selectedSort === 'merit_desc') {
                return ($b['merit'] ?? 0) <=> ($a['merit'] ?? 0);
            }
            if ($selectedSort === 'merit_asc') {
                $mA = ($a['merit'] ?? 0) > 0 ? $a['merit'] : 999;
                $mB = ($b['merit'] ?? 0) > 0 ? $b['merit'] : 999;

                return $mA <=> $mB;
            }
            if ($selectedSort === 'code_asc') {
                return strcmp((string) $a['code'], (string) $b['code']);
            }

            return strcasecmp((string) $a['name'], (string) $b['name']);
        });

        // Compute merit range for active results
        $numericMerits = array_values(array_filter(array_column($filtered, 'merit'), fn ($m) => $m !== null && $m > 0));
        $meritRange = !empty($numericMerits)
            ? [
                'min' => number_format(min($numericMerits), 1),
                'max' => number_format(max($numericMerits), 1),
            ]
            : null;

        // Hard-capped server-side pagination (max 12 grid / 18 ledger — blocks bulk dumping)
        $perPage = $viewMode === 'ledger' ? 18 : 12;
        $totalFiltered = count($filtered);
        $lastPage = max(1, (int) ceil($totalFiltered / $perPage));
        $currentPage = max(1, min($lastPage, (int) $request->query('page', 1)));
        $offset = ($currentPage - 1) * $perPage;
        $pageSlice = array_slice($filtered, $offset, $perPage);

        // Minimal field projection: omit entry_requirement, raw rules, and timestamps from list responses
        $programmesPayload = array_map(fn (array $p) => [
            'id' => $p['id'],
            'code' => $p['code'],
            'name' => $p['name'],
            'institution' => $p['institution'],
            'level' => $p['level'],
            'merit' => $p['merit'],
            'notes' => $p['notes'],
            'riasec_types' => $p['riasec_types'],
            'riasec_type' => $p['riasec_type'],
            'sub_riasec_type' => $p['sub_riasec_type'],
            'riasec_match' => $p['riasec_match'],
        ], $pageSlice);

        return Inertia::render('Directory/Index', [
            'programmes' => $programmesPayload,
            'pagination' => [
                'current_page' => $currentPage,
                'last_page' => $lastPage,
                'per_page' => $perPage,
                'total' => $totalFiltered,
            ],
            'filters' => [
                'q' => $searchQuery,
                'inst' => $selectedInst,
                'level' => $selectedLevel,
                'tag' => $selectedTag,
                'riasec' => $selectedRiasec,
                'chance' => $selectedChance,
                'sort' => $selectedSort,
                'view' => $viewMode,
                'sim_merit' => $simulatedMerit,
                'only_saved' => !empty($savedIds),
            ],
            'universities' => $universitiesPayload,
            'facetCounts' => $facetCounts,
            'stats' => [
                'totalProgrammes' => $totalCatalogCount,
                'totalUniversities' => $universitiesPayload->count(),
            ],
            'meritRange' => $meritRange,
            'totalCatalogCount' => $totalCatalogCount,
            'userMeritScore' => $userMeritScore,
            'userTopTraits' => $userTopTraits,
        ]);
    }

    /**
     * On-demand single-programme detail endpoint (protected by anti-scrape XHR + strict rate limit).
     * Prevents bulk scraping of full SPM entry requirements in directory list payloads.
     */
    public function show(Programme $programme): JsonResponse
    {
        return response()->json([
            'id' => $programme->id,
            'code' => $programme->code,
            'entry_requirement' => $programme->entry_requirement,
        ]);
    }

    /**
     * Lightweight server-side admission chance classifier mirroring resources/js/Utils/admissionChance.js
     * so server-side sorting & filtering stay 100% consistent with the frontend gauge.
     *
     * @return array{status: string, priority: int, scoreDiff: float|null}
     */
    private function evaluateAdmissionChance(float $studentMerit, $progMerit, ?string $notes = null): array
    {
        $isInterview = $notes && stripos($notes, 'temuduga') !== false;

        if ($progMerit === null || (float) $progMerit <= 0) {
            return [
                'status' => $isInterview ? 'temuduga' : 'terbuka',
                'priority' => $isInterview ? 3 : 2,
                'scoreDiff' => null,
            ];
        }

        $diff = round($studentMerit - (float) $progMerit, 2);

        if ($diff >= 0) {
            return ['status' => 'tinggi', 'priority' => 1, 'scoreDiff' => $diff];
        }
        if ($diff >= -6) {
            return ['status' => 'sederhana', 'priority' => 2, 'scoreDiff' => $diff];
        }

        return ['status' => 'sasaran', 'priority' => 3, 'scoreDiff' => $diff];
    }
}
