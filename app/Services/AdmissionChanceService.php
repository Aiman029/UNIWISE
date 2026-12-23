<?php

namespace App\Services;

class AdmissionChanceService
{
    /**
     * Classify admission chance mirroring DirectoryController's server-side sorting & filtering.
     *
     * @return array{status: string, priority: int, scoreDiff: float|null}
     */
    public static function evaluate(float $studentMerit, float|int|string|null $progMerit, ?string $notes = null): array
    {
        $isInterview = $notes !== null && stripos($notes, 'temuduga') !== false;

        if ($progMerit === null || $progMerit === '' || (float) $progMerit <= 0) {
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
