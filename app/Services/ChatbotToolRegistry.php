<?php

namespace App\Services;

use App\Models\Programme;
use App\Models\Recommendation;
use App\Models\SpmResult;
use App\Models\University;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

class ChatbotToolRegistry
{
    private const MAX_SEARCH_RESULTS = 8;
    private const MAX_COMPARE_ITEMS = 4;

    private const VALID_RIASEC = [
        'Realistic',
        'Investigative',
        'Artistic',
        'Social',
        'Enterprising',
        'Conventional',
    ];

    /** @var array<int, array<string, mixed>> */
    private array $collectedCards = [];

    /** @var array<int, string> */
    private array $collectedSources = [];

    /** @var array<int, string> */
    private array $usedTools = [];

    /** @var array<int, string> */
    private array $knownCodes = [];

    public function __construct(private readonly User $user)
    {
    }

    public function reset(): void
    {
        $this->collectedCards = [];
        $this->collectedSources = [];
        $this->usedTools = [];
        $this->knownCodes = [];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function getCollectedCards(): array
    {
        return array_values($this->collectedCards);
    }

    /**
     * @return array<int, string>
     */
    public function getCollectedSources(): array
    {
        return array_values(array_unique($this->collectedSources));
    }

    /**
     * @return array<int, string>
     */
    public function getUsedTools(): array
    {
        return array_values(array_unique($this->usedTools));
    }

    /**
     * @return array<int, string>
     */
    public function getKnownCodes(): array
    {
        return array_values(array_unique($this->knownCodes));
    }

    /**
     * OpenAI/Ollama compatible function tool definitions (strictly read-only).
     *
     * @return array<int, array<string, mixed>>
     */
    public static function definitions(): array
    {
        return [
            [
                'type' => 'function',
                'function' => [
                    'name' => 'get_my_profile',
                    'description' => 'Get the currently logged-in student SPM results, calculated merit score, stream, and latest IMKS/RIASEC Holland top-3 traits. Always call this before giving personalized advice.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => new \stdClass(),
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'search_programmes',
                    'description' => 'Search UniWise IPTA/TVET programmes by keyword, institution/code (e.g. UPSI, UM, UiTM), level (Diploma, Foundation, Certificate), RIASEC trait, tag (stem, tvet, temuduga), or max_merit. Returns at most 8 verified database records.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'keyword' => [
                                'type' => 'string',
                                'description' => 'Programme name or UPU code keyword, e.g. komputer, pendidikan, kejuruteraan.',
                            ],
                            'institution' => [
                                'type' => 'string',
                                'description' => 'Institution name or short code, e.g. UPSI, UM, UiTM, UTHM.',
                            ],
                            'level' => [
                                'type' => 'string',
                                'enum' => ['Diploma', 'Foundation', 'Certificate'],
                            ],
                            'riasec' => [
                                'type' => 'string',
                                'enum' => self::VALID_RIASEC,
                            ],
                            'tag' => [
                                'type' => 'string',
                                'enum' => ['stem', 'tvet', 'temuduga'],
                            ],
                            'max_merit' => [
                                'type' => 'number',
                                'description' => 'Filter programmes whose recorded merit is less than or equal to this value.',
                            ],
                        ],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'get_programme_details',
                    'description' => 'Get full verified details of one programme (exact entry_requirement, notes, merit, min_grade, RIASEC types) by UPU code (e.g. UA4222001) or database ID.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'code' => [
                                'type' => 'string',
                                'description' => 'Exact UPU code such as UA4222001.',
                            ],
                            'id' => [
                                'type' => 'integer',
                                'description' => 'Numeric programme ID in UniWise.',
                            ],
                        ],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'compare_programmes',
                    'description' => 'Compare 2 to 4 programmes side by side using exact database records.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'ids' => [
                                'type' => 'array',
                                'items' => ['type' => 'integer'],
                                'description' => 'Array of 2 to 4 programme database IDs.',
                            ],
                            'codes' => [
                                'type' => 'array',
                                'items' => ['type' => 'string'],
                                'description' => 'Array of 2 to 4 exact UPU codes.',
                            ],
                        ],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'simulate_merit_change',
                    'description' => 'Calculate hypothetical SPM merit percentage if one or more subject grades change. Does NOT save anything to the database.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'overrides' => [
                                'type' => 'array',
                                'description' => 'Subjects and hypothetical new SPM grades.',
                                'items' => [
                                    'type' => 'object',
                                    'properties' => [
                                        'subject' => ['type' => 'string'],
                                        'grade' => [
                                            'type' => 'string',
                                            'enum' => array_keys(MeritCalculator::GRADE_POINTS),
                                        ],
                                    ],
                                    'required' => ['subject', 'grade'],
                                ],
                            ],
                        ],
                        'required' => ['overrides'],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'get_curated_faq',
                    'description' => 'Look up curated UniWise FAQ answers about IMKS 2013, merit calculation formula, Temuduga, missing/null merit, UPU strategy, disclaimers, or emotional wellbeing support.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'topic' => [
                                'type' => 'string',
                                'description' => 'Topic keyword in Malay or English.',
                            ],
                        ],
                        'required' => ['topic'],
                    ],
                ],
            ],
        ];
    }

    /**
     * Dispatch a named tool call safely. Always ignores any untrusted user_id passed by LLM.
     *
     * @param  array<string, mixed>  $arguments
     * @return array<string, mixed>
     */
    public function execute(string $name, array $arguments = []): array
    {
        $this->usedTools[] = $name;

        return match ($name) {
            'get_my_profile' => $this->getMyProfile(),
            'search_programmes' => $this->searchProgrammes($arguments),
            'get_programme_details' => $this->getProgrammeDetails($arguments),
            'compare_programmes' => $this->compareProgrammes($arguments),
            'simulate_merit_change' => $this->simulateMeritChange($arguments),
            'get_curated_faq' => $this->getCuratedFaq($arguments),
            default => ['error' => "Unknown tool: {$name}"],
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function getMyProfile(): array
    {
        $spmRecords = SpmResult::where('user_id', $this->user->id)
            ->orderBy('subject')
            ->get(['subject', 'grade', 'stream']);

        $hasSpm = $spmRecords->isNotEmpty();
        $meritScore = $hasSpm ? MeritCalculator::calculate($spmRecords->toArray()) : null;
        $stream = $hasSpm ? $spmRecords->first()->stream : null;

        if ($hasSpm) {
            $this->collectedSources[] = 'profile:spm';
        }

        $latestRec = Recommendation::where('user_id', $this->user->id)
            ->whereNotNull('riasec_scores')
            ->orderByDesc('date_generated')
            ->first();

        $topTraits = [];
        $hollandCode = null;
        $hasImks = false;

        if ($latestRec && ! empty($latestRec->riasec_scores)) {
            $hasImks = true;
            $rankingScores = $latestRec->imks_result['exact_category_scores'] ?? $latestRec->riasec_scores;
            $topTraits = RiasecMatcher::getTopTraitSummaries($rankingScores, 3, $latestRec->riasec_scores);
            $hollandCode = implode('-', array_column($topTraits, 'code'));
            $this->collectedSources[] = 'profile:imks';
        }

        return [
            'student_name' => $this->user->name,
            'has_spm' => $hasSpm,
            'stream' => $stream,
            'merit_score' => $meritScore,
            'spm_results' => $spmRecords->map(fn ($r) => [
                'subject' => $r->subject,
                'grade' => $r->grade,
            ])->values()->all(),
            'has_imks' => $hasImks,
            'holland_code' => $hollandCode,
            'dominant_trait' => $latestRec?->dominant_trait,
            'top_traits' => $topTraits,
            'note' => ! $hasSpm
                ? 'Pelajar belum mengisi keputusan SPM.'
                : (! $hasImks ? 'Pelajar belum mengambil ujian IMKS/RIASEC.' : 'Profil lengkap.'),
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function searchProgrammes(array $args): array
    {
        $keyword = strtolower(trim((string) ($args['keyword'] ?? '')));
        $institution = strtolower(trim((string) ($args['institution'] ?? '')));
        $level = trim((string) ($args['level'] ?? ''));
        $riasec = trim((string) ($args['riasec'] ?? ''));
        $tag = strtolower(trim((string) ($args['tag'] ?? '')));
        $maxMerit = isset($args['max_merit']) && is_numeric($args['max_merit'])
            ? (float) $args['max_merit']
            : null;

        if ($riasec !== '' && ! in_array($riasec, self::VALID_RIASEC, true)) {
            $riasec = '';
        }

        $studentContext = $this->getStudentContextForMatching();
        $catalog = $this->loadCatalog();
        $uniCodeByName = $this->loadUniCodeMap();

        $matches = [];
        foreach ($catalog as $item) {
            $uniCode = $uniCodeByName[strtolower(trim((string) $item['institution']))] ?? '';

            if ($keyword !== '') {
                $hit = str_contains(strtolower((string) $item['name']), $keyword)
                    || str_contains(strtolower((string) $item['code']), $keyword)
                    || str_contains(strtolower((string) $item['institution']), $keyword)
                    || str_contains($uniCode, $keyword);
                if (! $hit) {
                    continue;
                }
            }

            if ($institution !== '') {
                $hitInst = str_contains(strtolower((string) $item['institution']), $institution)
                    || $uniCode === $institution;
                if (! $hitInst) {
                    continue;
                }
            }

            if ($level !== '' && strcasecmp((string) $item['level'], $level) !== 0) {
                continue;
            }

            if ($riasec !== '' && ! in_array($riasec, $item['riasec_types'], true)) {
                continue;
            }

            if ($tag === 'stem' && ! $item['is_stem']) {
                continue;
            }
            if ($tag === 'tvet' && ! $item['is_tvet']) {
                continue;
            }
            if ($tag === 'temuduga' && ! $item['is_interview']) {
                continue;
            }

            if ($maxMerit !== null) {
                if ($item['merit'] === null || (float) $item['merit'] > $maxMerit) {
                    continue;
                }
            }

            $riasecScore = ! empty($studentContext['top_traits']) && ! empty($item['riasec_types'])
                ? RiasecMatcher::scoreMatch($item['riasec_types'], $studentContext['top_traits'])
                : null;

            $chance = $studentContext['merit'] !== null
                ? AdmissionChanceService::evaluate($studentContext['merit'], $item['merit'], $item['notes'])
                : null;

            $matches[] = [
                'id' => $item['id'],
                'code' => $item['code'],
                'name' => $item['name'],
                'institution' => $item['institution'],
                'level' => $item['level'],
                'merit' => $item['merit'],
                'notes' => $item['notes'],
                'riasec_types' => $item['riasec_types'],
                'riasec_match_score' => $riasecScore,
                'chance_status' => $chance['status'] ?? null,
                '_priority' => $chance['priority'] ?? 9,
            ];
        }

        usort($matches, function (array $a, array $b) use ($studentContext) {
            if (! empty($studentContext['top_traits'])) {
                $rDiff = ($b['riasec_match_score'] ?? 0) <=> ($a['riasec_match_score'] ?? 0);
                if ($rDiff !== 0) {
                    return $rDiff;
                }
            }

            if ($studentContext['merit'] !== null) {
                $pDiff = $a['_priority'] <=> $b['_priority'];
                if ($pDiff !== 0) {
                    return $pDiff;
                }
            }

            return ($b['merit'] ?? -1) <=> ($a['merit'] ?? -1);
        });

        $totalFound = count($matches);
        $top = array_slice($matches, 0, self::MAX_SEARCH_RESULTS);

        $results = [];
        foreach ($top as $row) {
            unset($row['_priority']);
            $results[] = $row;
            $this->registerProgrammeCard($row);
        }

        return [
            'total_found' => $totalFound,
            'returned' => count($results),
            'programmes' => $results,
            'note' => $totalFound === 0
                ? 'Tiada program dalam pangkalan data UniWise sepadan dengan penapis ini.'
                : 'Setiap program mempunyai skor merit tepat atau null (belum direkodkan).',
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function getProgrammeDetails(array $args): array
    {
        $code = strtoupper(trim((string) ($args['code'] ?? '')));
        $id = isset($args['id']) && is_numeric($args['id']) ? (int) $args['id'] : null;

        if ($code === '' && ($id === null || $id <= 0)) {
            return ['error' => 'Sila berikan kod UPU atau ID program.'];
        }

        $query = Programme::with(['rules' => fn ($q) => $q->orderBy('id')]);
        $programme = $code !== ''
            ? $query->whereRaw('UPPER(code) = ?', [$code])->first()
            : $query->find($id);

        if (! $programme) {
            return [
                'found' => false,
                'note' => 'Program tidak dijumpai dalam pangkalan data UniWise.',
            ];
        }

        $payload = $this->formatProgrammeDetail($programme);
        $this->registerProgrammeCard($payload);

        return [
            'found' => true,
            'programme' => $payload,
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function compareProgrammes(array $args): array
    {
        $rawIds = is_array($args['ids'] ?? null) ? array_values(array_filter(array_map('intval', $args['ids']), fn ($v) => $v > 0)) : [];
        $rawCodes = is_array($args['codes'] ?? null) ? array_values(array_filter(array_map(fn ($c) => strtoupper(trim((string) $c)), $args['codes']))) : [];

        if (count($rawIds) > self::MAX_COMPARE_ITEMS || count($rawCodes) > self::MAX_COMPARE_ITEMS) {
            return ['error' => 'Maksimum 4 program sahaja boleh dibandingkan serentak.'];
        }

        if (empty($rawIds) && empty($rawCodes)) {
            return ['error' => 'Sila berikan 2 hingga 4 ID atau kod UPU program.'];
        }

        $query = Programme::with(['rules' => fn ($q) => $q->orderBy('id')]);
        if (! empty($rawIds)) {
            $programmes = $query->whereIn('id', $rawIds)->get();
        } else {
            $programmes = $query->where(function ($q) use ($rawCodes) {
                foreach ($rawCodes as $code) {
                    $q->orWhereRaw('UPPER(code) = ?', [$code]);
                }
            })->get();
        }

        if ($programmes->isEmpty()) {
            return [
                'found' => 0,
                'programmes' => [],
                'note' => 'Tiada program sepadan dijumpai untuk dibandingkan.',
            ];
        }

        $formatted = [];
        foreach ($programmes->take(self::MAX_COMPARE_ITEMS) as $prog) {
            $detail = $this->formatProgrammeDetail($prog);
            $formatted[] = $detail;
            $this->registerProgrammeCard($detail);
        }

        return [
            'found' => count($formatted),
            'programmes' => $formatted,
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function simulateMeritChange(array $args): array
    {
        $overrides = is_array($args['overrides'] ?? null) ? $args['overrides'] : [];
        if (empty($overrides)) {
            return ['error' => 'Sila berikan sekurang-kurangnya satu subjek dan gred simulasi.'];
        }

        $spmRecords = SpmResult::where('user_id', $this->user->id)->get(['subject', 'grade']);
        if ($spmRecords->isEmpty()) {
            return [
                'has_spm' => false,
                'note' => 'Pelajar belum mempunyai rekod SPM dalam UniWise untuk disimulasikan.',
            ];
        }

        $currentMerit = MeritCalculator::calculate($spmRecords->toArray());
        $simulated = $spmRecords->map(fn ($r) => [
            'subject' => (string) $r->subject,
            'grade' => strtoupper(trim((string) $r->grade)),
        ])->values()->all();

        $appliedChanges = [];
        foreach ($overrides as $ov) {
            $subject = trim((string) ($ov['subject'] ?? ''));
            $newGrade = strtoupper(trim((string) ($ov['grade'] ?? '')));
            if ($subject === '' || ! array_key_exists($newGrade, MeritCalculator::GRADE_POINTS)) {
                continue;
            }

            $matched = false;
            foreach ($simulated as &$row) {
                if (strcasecmp($row['subject'], $subject) === 0 || stripos($row['subject'], $subject) !== false) {
                    $appliedChanges[] = [
                        'subject' => $row['subject'],
                        'from' => $row['grade'],
                        'to' => $newGrade,
                    ];
                    $row['grade'] = $newGrade;
                    $matched = true;
                    break;
                }
            }
            unset($row);

            if (! $matched) {
                $simulated[] = ['subject' => $subject, 'grade' => $newGrade];
                $appliedChanges[] = [
                    'subject' => $subject,
                    'from' => null,
                    'to' => $newGrade,
                ];
            }
        }

        $simulatedMerit = MeritCalculator::calculate($simulated);
        $this->collectedSources[] = 'profile:spm';

        return [
            'has_spm' => true,
            'current_merit' => $currentMerit,
            'simulated_merit' => $simulatedMerit,
            'difference' => round($simulatedMerit - $currentMerit, 1),
            'changes_applied' => $appliedChanges,
            'saved_to_db' => false,
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function getCuratedFaq(array $args): array
    {
        $topic = strtolower(trim((string) ($args['topic'] ?? '')));
        $faqPath = database_path('data/chatbot_faq.json');

        if (! File::exists($faqPath)) {
            return ['found' => 0, 'entries' => []];
        }

        $entries = json_decode((string) File::get($faqPath), true);
        if (! is_array($entries)) {
            return ['found' => 0, 'entries' => []];
        }

        $matched = [];
        foreach ($entries as $entry) {
            $haystack = strtolower(implode(' ', array_merge(
                [(string) ($entry['topic'] ?? ''), (string) ($entry['question_ms'] ?? ''), (string) ($entry['answer_ms'] ?? '')],
                is_array($entry['keywords'] ?? null) ? $entry['keywords'] : []
            )));

            if ($topic === '' || str_contains($haystack, $topic)) {
                $matched[] = [
                    'id' => $entry['id'],
                    'question' => $entry['question_ms'],
                    'answer' => $entry['answer_ms'],
                    'source' => $entry['source'],
                ];
                if (! empty($entry['source'])) {
                    $this->collectedSources[] = (string) $entry['source'];
                }
            }
        }

        if (empty($matched)) {
            // Token fallback for multi-word queries
            $tokens = array_filter(preg_split('/\s+/', $topic) ?: [], fn ($t) => strlen($t) >= 3);
            foreach ($entries as $entry) {
                $keywords = array_map('strtolower', is_array($entry['keywords'] ?? null) ? $entry['keywords'] : []);
                foreach ($tokens as $tok) {
                    foreach ($keywords as $kw) {
                        if (str_contains($kw, $tok) || str_contains($tok, $kw)) {
                            $matched[] = [
                                'id' => $entry['id'],
                                'question' => $entry['question_ms'],
                                'answer' => $entry['answer_ms'],
                                'source' => $entry['source'],
                            ];
                            if (! empty($entry['source'])) {
                                $this->collectedSources[] = (string) $entry['source'];
                            }
                            continue 3;
                        }
                    }
                }
            }
        }

        return [
            'found' => count($matched),
            'entries' => array_slice($matched, 0, 3),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatProgrammeDetail(Programme $programme): array
    {
        $rules = $programme->relationLoaded('rules') ? $programme->rules : $programme->rules()->get();
        $minGrade = $rules->pluck('min_grade')->filter()->first();
        $studentContext = $this->getStudentContextForMatching();
        $progTraits = $programme->getOrderedRiasecTypes();
        $merit = $programme->merit !== null ? (float) $programme->merit : null;

        $chance = $studentContext['merit'] !== null
            ? AdmissionChanceService::evaluate($studentContext['merit'], $merit, $programme->notes)
            : null;

        return [
            'id' => $programme->id,
            'code' => $programme->code,
            'name' => $programme->name,
            'institution' => $programme->institution,
            'level' => $programme->level,
            'merit' => $merit,
            'merit_status' => $merit === null ? 'belum_direkodkan' : 'direkodkan',
            'notes' => $programme->notes,
            'entry_requirement' => $programme->entry_requirement,
            'min_grade' => $minGrade,
            'riasec_types' => $progTraits,
            'chance_status' => $chance['status'] ?? null,
        ];
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function registerProgrammeCard(array $row): void
    {
        $id = (int) ($row['id'] ?? 0);
        if ($id <= 0) {
            return;
        }

        $code = (string) ($row['code'] ?? '');
        if ($code !== '') {
            $this->knownCodes[] = strtoupper($code);
        }

        $this->collectedSources[] = "programmes:id={$id}";
        $this->collectedCards[$id] = [
            'id' => $id,
            'code' => $code,
            'name' => (string) ($row['name'] ?? ''),
            'institution' => (string) ($row['institution'] ?? ''),
            'level' => (string) ($row['level'] ?? ''),
            'merit' => array_key_exists('merit', $row) && $row['merit'] !== null ? (float) $row['merit'] : null,
            'notes' => $row['notes'] ?? null,
            'riasec_types' => is_array($row['riasec_types'] ?? null) ? array_values($row['riasec_types']) : [],
            'chance_status' => $row['chance_status'] ?? null,
        ];
    }

    /**
     * @return array{merit: float|null, top_traits: array<int, string>}
     */
    private function getStudentContextForMatching(): array
    {
        $spm = SpmResult::where('user_id', $this->user->id)->get(['subject', 'grade']);
        $merit = $spm->isNotEmpty() ? MeritCalculator::calculate($spm->toArray()) : null;

        $latestRec = Recommendation::where('user_id', $this->user->id)
            ->whereNotNull('riasec_scores')
            ->orderByDesc('date_generated')
            ->first();

        $topTraits = [];
        if ($latestRec && ! empty($latestRec->riasec_scores)) {
            $rankingScores = $latestRec->imks_result['exact_category_scores'] ?? $latestRec->riasec_scores;
            $topTraits = RiasecMatcher::getTopTraits($rankingScores, 3);
        }

        return [
            'merit' => $merit,
            'top_traits' => $topTraits,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function loadCatalog(): array
    {
        return Cache::remember('directory_catalog_v1', 3600, function () {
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
    }

    /**
     * @return array<string, string>
     */
    private function loadUniCodeMap(): array
    {
        $universities = Cache::remember('directory_universities_v1', 3600, function () {
            return University::orderBy('name')->get(['id', 'code', 'name', 'type', 'logo']);
        });

        $map = [];
        foreach ($universities as $u) {
            $map[strtolower(trim((string) $u->name))] = strtolower(trim((string) $u->code));
        }

        return $map;
    }
}
