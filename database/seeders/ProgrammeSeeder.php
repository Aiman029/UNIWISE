<?php

namespace Database\Seeders;

use App\Models\Programme;
use App\Models\Recommendation;
use App\Models\RecommendationRule;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class ProgrammeSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('data/programmes.json');

        if (!File::exists($jsonPath)) {
            return;
        }

        // Upgrade legacy Politeknik & Kolej Komuniti rows in-place if present so existing recommendation FKs remain valid
        $legacyInPlaceUpgrades = [
            1 => 'EP4521001',
            2 => 'EP4522001',
            12 => 'EP4342001',
            19 => 'EP4481001',
            3 => 'KK3525001',
            13 => 'KK3345001',
            20 => 'KK3213001',
        ];

        $programmes = json_decode(File::get($jsonPath), true);
        $byCode = [];
        foreach ($programmes as $item) {
            if (!empty($item['code'])) {
                $byCode[$item['code']] = $item;
            }
        }

        foreach ($legacyInPlaceUpgrades as $legacyId => $targetCode) {
            $legacyRow = Programme::find($legacyId);
            if ($legacyRow && empty($legacyRow->code) && isset($byCode[$targetCode]) && !Programme::where('code', $targetCode)->exists()) {
                $p = $byCode[$targetCode];
                $legacyRow->update([
                    'code' => $p['code'],
                    'name' => $p['name'],
                    'institution' => $p['institution'],
                    'level' => $p['level'],
                    'merit' => $p['merit'] ?? null,
                    'entry_requirement' => $p['entry_requirement'],
                    'notes' => $p['notes'] ?? null,
                ]);
            }
        }

        foreach ($programmes as $p) {
            $lookup = !empty($p['code'])
                ? ['code' => $p['code']]
                : ['name' => $p['name'], 'institution' => $p['institution']];

            Programme::updateOrCreate(
                $lookup,
                [
                    'name' => $p['name'],
                    'institution' => $p['institution'],
                    'code' => $p['code'] ?? null,
                    'level' => $p['level'],
                    'merit' => $p['merit'] ?? null,
                    'entry_requirement' => $p['entry_requirement'],
                    'notes' => $p['notes'] ?? null,
                ]
            );
        }

        // Remove stale un-coded duplicate rows left over from early seeders, remapping any historical recommendations first
        $staleRows = Programme::whereNull('code')->get();
        foreach ($staleRows as $stale) {
            $replacement = Programme::whereNotNull('code')
                ->whereRaw('LOWER(name) LIKE ?', ['%' . strtolower($stale->name) . '%'])
                ->first()
                ?? Programme::whereNotNull('code')->where('level', $stale->level)->first();

            if ($replacement) {
                Recommendation::where('programme_id', $stale->id)->update([
                    'programme_id' => $replacement->id,
                ]);
            }

            RecommendationRule::where('programme_id', $stale->id)->delete();
            $stale->delete();
        }
    }
}
