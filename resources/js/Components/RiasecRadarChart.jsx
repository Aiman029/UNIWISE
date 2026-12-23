import React from 'react';

const CATEGORIES = [
    { key: 'Realistic', short: 'Real', code: 'R', label: 'Realistik (R)' },
    { key: 'Investigative', short: 'Invs', code: 'I', label: 'Investigatif (I)' },
    { key: 'Artistic', short: 'Arti', code: 'A', label: 'Artistik (A)' },
    { key: 'Social', short: 'Sosi', code: 'S', label: 'Sosial (S)' },
    { key: 'Enterprising', short: 'Entr', code: 'E', label: 'Enterprising (E)' },
    { key: 'Conventional', short: 'Konv', code: 'C', label: 'Konvensional (C)' },
];

export default function RiasecRadarChart({
    scores = {},
    size = 320,
    maxVal: propMaxVal = null,
    dark = false,
}) {
    const center = size / 2;
    const radius = size / 2 - (dark ? 52 : 45);
    const maxObserved = Math.max(0, ...CATEGORIES.map((cat) => Number(scores?.[cat.key] ?? 0)));
    const maxVal = propMaxVal ?? (maxObserved > 5 ? 10 : 5);
    const angleStep = (Math.PI * 2) / 6;
    const gradientId = dark ? 'riasec-radar-dark-fill' : 'riasec-radar-light-fill';

    const getPoint = (index, value) => {
        const angle = index * angleStep - Math.PI / 2;
        const r = (Math.max(0, Math.min(value, maxVal)) / maxVal) * radius;
        return {
            x: center + r * Math.cos(angle),
            y: center + r * Math.sin(angle),
        };
    };

    const dataPoints = CATEGORIES.map((cat, i) => {
        const val = scores ? (scores[cat.key] ?? 0) : 0;
        return getPoint(i, val);
    });

    const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');
    const levels = [0.2, 0.4, 0.6, 0.8, 1.0].map((ratio) => ratio * maxVal);

    return (
        <div className="flex flex-col items-center justify-center">
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="overflow-visible select-none max-w-full h-auto"
                role="img"
                aria-label="Graf radar profil personaliti RIASEC"
            >
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                        {dark ? (
                            <>
                                <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.58" />
                                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.34" />
                            </>
                        ) : (
                            <>
                                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.38" />
                                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.28" />
                            </>
                        )}
                    </linearGradient>
                </defs>

                {/* Concentric hexagonal webs */}
                {levels.map((level) => {
                    const levelPoints = CATEGORIES.map((_, i) => {
                        const pt = getPoint(i, level);
                        return `${pt.x},${pt.y}`;
                    }).join(' ');

                    return (
                        <polygon
                            key={`level-${level}`}
                            points={levelPoints}
                            fill={
                                level === maxVal
                                    ? dark
                                        ? 'rgba(255, 255, 255, 0.035)'
                                        : '#f8fafc'
                                    : 'none'
                            }
                            stroke={dark ? 'rgba(196, 181, 253, 0.22)' : '#e2e8f0'}
                            strokeWidth={level === maxVal ? '1.3' : '1'}
                            strokeDasharray={level < maxVal ? '3 3' : 'none'}
                        />
                    );
                })}

                {/* Axis spokes */}
                {CATEGORIES.map((_, i) => {
                    const pt = getPoint(i, maxVal);
                    return (
                        <line
                            key={`spoke-${i}`}
                            x1={center}
                            y1={center}
                            x2={pt.x}
                            y2={pt.y}
                            stroke={dark ? 'rgba(196, 181, 253, 0.2)' : '#cbd5e1'}
                            strokeWidth="1"
                        />
                    );
                })}

                {/* Filled radar data polygon */}
                {polygonPoints && (
                    <polygon
                        points={polygonPoints}
                        fill={`url(#${gradientId})`}
                        stroke={dark ? '#fbbf24' : '#4f46e5'}
                        strokeWidth={dark ? '2.4' : '2.5'}
                        strokeLinejoin="round"
                    />
                )}

                {/* Vertex dots */}
                {dataPoints.map((pt, i) => (
                    <circle
                        key={`dot-${i}`}
                        cx={pt.x}
                        cy={pt.y}
                        r={dark ? '4.8' : '4.5'}
                        fill={dark ? '#fbbf24' : '#4338ca'}
                        stroke={dark ? '#18133d' : '#ffffff'}
                        strokeWidth="2"
                    />
                ))}

                {/* Category labels */}
                {CATEGORIES.map((cat, i) => {
                    const angle = i * angleStep - Math.PI / 2;
                    const labelR = radius + (dark ? 30 : 24);
                    const lx = center + labelR * Math.cos(angle);
                    const ly = center + labelR * Math.sin(angle);
                    const score = scores ? (scores[cat.key] ?? 0) : 0;

                    if (dark) {
                        return (
                            <g key={`label-${cat.key}`}>
                                <text
                                    x={lx}
                                    y={ly - 3}
                                    textAnchor="middle"
                                    fill="#e9d5ff"
                                    fontSize="11"
                                    fontWeight="700"
                                >
                                    {cat.short} ({cat.code})
                                </text>
                                <text
                                    x={lx}
                                    y={ly + 11}
                                    textAnchor="middle"
                                    fill="#fcd34d"
                                    fontSize="11.5"
                                    fontWeight="800"
                                    fontFamily="IBM Plex Mono, monospace"
                                >
                                    {score}/{maxVal}
                                </text>
                            </g>
                        );
                    }

                    return (
                        <text
                            key={`label-${cat.key}`}
                            x={lx}
                            y={ly + 4}
                            textAnchor="middle"
                            className="text-xs font-semibold fill-slate-700"
                            fontSize="11"
                        >
                            {cat.short}: {score}
                        </text>
                    );
                })}
            </svg>
        </div>
    );
}
