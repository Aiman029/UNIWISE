<?php

namespace App\Http\Controllers;

use App\Models\SpmResult;
use App\Services\MeritCalculator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AcademicResultController extends Controller
{
    public const UNIVERSAL_SUBJECTS = [
        'Bahasa Melayu',
        'Bahasa Inggeris',
        'Matematik',
        'Sejarah',
    ];

    public const ELECTIVE_GROUPS = [
        'Teras Aliran & Nilai' => [
            'Sains',
            'Pendidikan Islam',
            'Pendidikan Moral',
        ],
        'STEM (Sains Tulen, Matematik & Teknologi)' => [
            'Matematik Tambahan',
            'Fizik',
            'Kimia',
            'Biologi',
            'Sains Tambahan',
            'Sains Komputer',
            'Grafik Komunikasi Teknikal',
            'Asas Kelestarian',
            'Reka Cipta',
            'Pertanian',
            'Sains Rumah Tangga',
            'Sains Sukan',
            'Pengajian Kejuruteraan Awam',
            'Pengajian Kejuruteraan Mekanikal',
            'Pengajian Kejuruteraan Elektrik dan Elektronik',
            'Lukisan Kejuruteraan',
            'Teknologi Maklumat dan Komunikasi',
        ],
        'Perniagaan, Perakaunan & Kemanusiaan' => [
            'Prinsip Perakaunan',
            'Ekonomi',
            'Perniagaan',
            'Geografi',
            'Pendidikan Seni Visual',
            'Pendidikan Muzik',
        ],
        'Pengajian Islam, KBD & Tahfiz (KBT)' => [
            'Tasawwur Islam',
            'Pendidikan Al-Quran dan As-Sunnah',
            'Pendidikan Syariah Islamiah',
            'Usul Al-Din',
            'Al-Syariah',
            "Al-Lughah Al-Arabiah Al-Mu'asirah",
            "Manahij Al-'Ulum Al-Islamiah",
            'Al-Adab Wa Al-Balaghah',
            'Hifz Al-Quran',
            'Maharat Al-Quran',
            'Turath Al-Quran Wa Al-Sunnah',
            'Turath Dirasat Islamiah',
            'Turath Bahasa Arab',
        ],
        'Bahasa & Kesusasteraan' => [
            'Bahasa Arab',
            'Bahasa Cina',
            'Bahasa Tamil',
            'Bahasa Iban',
            'Bahasa Kadazandusun',
            'Bahasa Semai',
            'Bahasa Perancis',
            'Bahasa Jepun',
            'Bahasa Jerman',
            'Bahasa Korea',
            'Kesusasteraan Melayu Komunikatif',
            'Kesusasteraan Melayu',
            'Kesusasteraan Inggeris',
            'Kesusasteraan Cina',
            'Kesusasteraan Tamil',
        ],
        'Mata Pelajaran Vokasional (MPV)' => [
            'Produksi Multimedia',
            'Grafik Berkomputer',
            'Pembinaan Domestik',
            'Pembuatan Perabot',
            'Pendawaian Domestik',
            'Menservis Peralatan Elektrik Domestik',
            'Menservis Automotif',
            'Menservis Motosikal',
            'Kimpalan Arka dan Gas',
            'Penyejukan dan Penyamanan Udara',
            'Katering dan Penyajian',
            'Pemprosesan Makanan',
            'Rekaan dan Jahitan Pakaian',
            'Asuhan dan Pendidikan Awal Kanak-kanak',
            'Landskap dan Nurseri',
            'Tanaman Makanan',
            'Akuakultur dan Haiwan Rekreasi',
            'Gerontologi Asas dan Geriatrik',
            'Penjagaan Muka dan Penggayaan Rambut',
            'Hiasan Dalaman',
            'Seni Reka Tanda',
            'Pemasangan Paip Domestik',
        ],
    ];

    /**
     * Flatten all elective subjects across categories.
     *
     * @return list<string>
     */
    public static function allElectives(): array
    {
        return array_values(array_unique(array_merge(...array_values(self::ELECTIVE_GROUPS))));
    }

    public const STREAMS = [
        'STEM A (Fizik, Kimia, Matematik Tambahan)',
        'STEM B (Biologi, Kimia, Fizik/Matematik Tambahan)',
        'STEM C (Teknikal & Vokasional)',
        'Sastera & Kemanusiaan',
        'Perniagaan & Perakaunan',
        'Agama',
    ];

    public const STREAM_PACKAGES = [
        'STEM A (Fizik, Kimia, Matematik Tambahan)' => [
            'defaults' => ['Fizik', 'Kimia', 'Matematik Tambahan'],
            'options' => ['Fizik', 'Kimia', 'Matematik Tambahan', 'Biologi', 'Sains Komputer'],
        ],
        'STEM B (Biologi, Kimia, Fizik/Matematik Tambahan)' => [
            'defaults' => ['Biologi', 'Kimia', 'Fizik'],
            'options' => ['Biologi', 'Kimia', 'Fizik', 'Matematik Tambahan', 'Sains Komputer', 'Pertanian', 'Sains Rumah Tangga', 'Sains Sukan'],
        ],
        'STEM C (Teknikal & Vokasional)' => [
            'defaults' => ['Sains', 'Grafik Komunikasi Teknikal', 'Sains Komputer'],
            'options' => [
                'Sains',
                'Grafik Komunikasi Teknikal',
                'Sains Komputer',
                'Asas Kelestarian',
                'Reka Cipta',
                'Pertanian',
                'Sains Rumah Tangga',
                'Pengajian Kejuruteraan Awam',
                'Pengajian Kejuruteraan Mekanikal',
                'Pengajian Kejuruteraan Elektrik dan Elektronik',
                'Lukisan Kejuruteraan',
                'Teknologi Maklumat dan Komunikasi',
                'Produksi Multimedia',
                'Grafik Berkomputer',
            ],
        ],
        'Sastera & Kemanusiaan' => [
            'defaults' => ['Sains', 'Geografi', 'Pendidikan Seni Visual'],
            'options' => [
                'Sains',
                'Geografi',
                'Pendidikan Seni Visual',
                'Pendidikan Muzik',
                'Kesusasteraan Melayu Komunikatif',
                'Kesusasteraan Melayu',
                'Kesusasteraan Inggeris',
                'Sains Sukan',
                'Pendidikan Islam',
                'Pendidikan Moral',
            ],
        ],
        'Perniagaan & Perakaunan' => [
            'defaults' => ['Prinsip Perakaunan', 'Ekonomi', 'Perniagaan'],
            'options' => ['Prinsip Perakaunan', 'Ekonomi', 'Perniagaan', 'Sains', 'Matematik Tambahan', 'Geografi'],
        ],
        'Agama' => [
            'defaults' => ['Pendidikan Al-Quran dan As-Sunnah', 'Pendidikan Syariah Islamiah', 'Bahasa Arab'],
            'options' => [
                'Pendidikan Al-Quran dan As-Sunnah',
                'Pendidikan Syariah Islamiah',
                'Bahasa Arab',
                'Tasawwur Islam',
                'Usul Al-Din',
                'Al-Syariah',
                "Al-Lughah Al-Arabiah Al-Mu'asirah",
                "Manahij Al-'Ulum Al-Islamiah",
                'Al-Adab Wa Al-Balaghah',
                'Hifz Al-Quran',
                'Maharat Al-Quran',
                'Sains',
            ],
        ],
    ];

    public const GRADES = ['A+', 'A', 'A-', 'B+', 'B', 'C+', 'C', 'D', 'E', 'G'];

    public function index(Request $request): Response
    {
        $existing = SpmResult::where('user_id', $request->user()->id)->get();
        $stream = $existing->first()?->stream ?? '';

        $meritScore = MeritCalculator::calculate($existing->toArray());

        return Inertia::render('Academic/Index', [
            'existingResults' => $existing,
            'existingStream' => $stream,
            'meritScore' => $meritScore,
            'universalSubjects' => self::UNIVERSAL_SUBJECTS,
            'availableElectives' => self::allElectives(),
            'electiveGroups' => self::ELECTIVE_GROUPS,
            'streams' => self::STREAMS,
            'streamPackages' => self::STREAM_PACKAGES,
            'grades' => self::GRADES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $allowedSubjects = array_merge(self::UNIVERSAL_SUBJECTS, self::allElectives());

        $request->validate([
            'stream' => ['required', 'string', Rule::in(self::STREAMS)],
            'results' => 'required|array|min:4|max:15',
            'results.*.subject' => ['required', 'string', Rule::in($allowedSubjects)],
            'results.*.grade' => ['required', 'string', Rule::in(self::GRADES)],
        ]);

        $subjects = array_map(fn ($r) => trim($r['subject']), $request->results);

        // Check for duplicates
        if (count($subjects) !== count(array_unique($subjects))) {
            return back()->withErrors([
                'duplicate' => 'Terdapat mata pelajaran berulang. Sila pastikan setiap subjek unik.',
            ])->with('error', 'Terdapat mata pelajaran berulang. Sila pastikan setiap subjek unik.');
        }

        // Verify all universal subjects are present
        foreach (self::UNIVERSAL_SUBJECTS as $mandatory) {
            if (! in_array($mandatory, $subjects)) {
                return back()->withErrors([
                    'universal' => "Mata pelajaran wajib '$mandatory' mesti dipilih.",
                ])->with('error', "Mata pelajaran wajib '$mandatory' mesti dipilih.");
            }
        }

        $userId = $request->user()->id;
        $stream = $request->stream;
        $now = now();

        $rowsToInsert = [];
        foreach ($request->results as $row) {
            if (! empty($row['subject']) && ! empty($row['grade'])) {
                $rowsToInsert[] = [
                    'user_id' => $userId,
                    'stream' => $stream,
                    'subject' => trim($row['subject']),
                    'grade' => trim($row['grade']),
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        // Atomically replace previous results with bulk-inserted set
        DB::transaction(function () use ($userId, $rowsToInsert) {
            SpmResult::where('user_id', $userId)->delete();
            if (!empty($rowsToInsert)) {
                SpmResult::insert($rowsToInsert);
            }
        });

        Cache::forget('admin_dashboard_analytics_v1');

        return redirect()->route('dashboard')->with('success', 'KEPUTUSAN AKADEMIK BERJAYA DISIMPAN');
    }
}
