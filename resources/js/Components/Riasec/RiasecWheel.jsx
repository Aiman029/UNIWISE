import React, { useId } from 'react';

function describeArc(cx, cy, rInner, rOuter, startAngle, endAngle) {
    const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
        const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
        return {
            x: Number((centerX + radius * Math.cos(angleInRadians)).toFixed(2)),
            y: Number((centerY + radius * Math.sin(angleInRadians)).toFixed(2)),
        };
    };

    const startOuter = polarToCartesian(cx, cy, rOuter, startAngle);
    const endOuter = polarToCartesian(cx, cy, rOuter, endAngle);
    const startInner = polarToCartesian(cx, cy, rInner, endAngle);
    const endInner = polarToCartesian(cx, cy, rInner, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
        'M', startOuter.x, startOuter.y,
        'A', rOuter, rOuter, 0, largeArcFlag, 1, endOuter.x, endOuter.y,
        'L', startInner.x, startInner.y,
        'A', rInner, rInner, 0, largeArcFlag, 0, endInner.x, endInner.y,
        'Z',
    ].join(' ');
}

const TICK_MARKS = Array.from({ length: 36 }, (_, idx) => idx * 10);

export default function RiasecWheel({
    dimensions,
    selectedIdx,
    wheelRotation,
    onSelect,
    variant = 'centerpiece',
}) {
    const uid = useId().replace(/:/g, '');
    const active = dimensions[selectedIdx];
    const isPeeking = variant === 'peeking';

    const handleTabKeyDown = (e, idx) => {
        const total = dimensions.length;
        let nextIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            nextIdx = (idx + 1) % total;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            nextIdx = (idx - 1 + total) % total;
        } else if (e.key === 'Home') {
            nextIdx = 0;
        } else if (e.key === 'End') {
            nextIdx = total - 1;
        }

        if (nextIdx !== null) {
            e.preventDefault();
            onSelect(nextIdx);
            const nextBtn = document.getElementById(`rx-tab-${uid}-${nextIdx}`);
            nextBtn?.focus();
        }
    };

    return (
        <div className={`rx-wheel-shell ${isPeeking ? 'is-peeking' : 'is-centerpiece'}`}>
            <div className="rx-wheel-stage">
                <svg
                    viewBox="0 0 560 560"
                    className="rx-wheel-svg"
                    role="img"
                    aria-label={`Roda Interaktif RIASEC — Dimensi aktif: ${active.code} ${active.label}`}
                >
                    <defs>
                        <filter id={`rx-glow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
                            <feGaussianBlur stdDeviation="10" result="blur" />
                            <feMerge>
                                <feMergeNode in="blur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Outer Swiss Telemetry Ring */}
                    <circle
                        cx="280"
                        cy="280"
                        r="270"
                        fill="none"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="1.5"
                        strokeDasharray="6 8"
                    />

                    {/* Dynamic Accent Glow Ring */}
                    <circle
                        cx="280"
                        cy="280"
                        r="254"
                        fill="none"
                        stroke={active.accent}
                        strokeWidth="2.5"
                        opacity="0.65"
                        className="rx-wheel-accent-ring"
                    />

                    {/* Degree Tick Marks */}
                    <g aria-hidden="true">
                        {TICK_MARKS.map((deg) => {
                            const isMajor = deg % 60 === 0;
                            return (
                                <line
                                    key={deg}
                                    x1="280"
                                    y1={isMajor ? '6' : '12'}
                                    x2="280"
                                    y2={isMajor ? '20' : '18'}
                                    stroke={isMajor ? active.accent : 'rgba(255,255,255,0.25)'}
                                    strokeWidth={isMajor ? '2.5' : '1.2'}
                                    transform={`rotate(${deg} 280 280)`}
                                />
                            );
                        })}
                    </g>

                    {/* Rotating 6-Segment RIASEC Wheel */}
                    <g
                        className="rx-wheel-rotor"
                        style={{
                            transform: `rotate(${wheelRotation}deg)`,
                        }}
                    >
                        {dimensions.map((d, idx) => {
                            const startAngle = idx * 60 + 2.2;
                            const endAngle = (idx + 1) * 60 - 2.2;
                            const midAngle = idx * 60 + 30;
                            const isCurrent = selectedIdx === idx;
                            const rOuter = isCurrent ? 245 : 226;
                            const rInner = isCurrent ? 102 : 106;
                            const pathData = describeArc(280, 280, rInner, rOuter, startAngle, endAngle);

                            return (
                                <g
                                    key={d.code}
                                    className={`rx-wheel-slice ${isCurrent ? 'is-active' : ''}`}
                                    onClick={() => onSelect(idx)}
                                >
                                    <path
                                        d={pathData}
                                        fill={d.accent}
                                        stroke={isCurrent ? '#FFFFFF' : '#17102F'}
                                        strokeWidth={isCurrent ? 5 : 4}
                                        filter={isCurrent ? `url(#rx-glow-${uid})` : undefined}
                                        className="rx-wheel-slice-path"
                                    />

                                    {/* Geometric Inner Notch Accent on Active Slice */}
                                    {isCurrent && (
                                        <path
                                            d={describeArc(280, 280, 232, 241, startAngle + 5, endAngle - 5)}
                                            fill={d.inkOnAccent}
                                            opacity="0.22"
                                            pointerEvents="none"
                                        />
                                    )}

                                    <g transform={`rotate(${midAngle} 280 280)`} pointerEvents="none">
                                        <text
                                            x="280"
                                            y={isCurrent ? '92' : '102'}
                                            textAnchor="middle"
                                            dominantBaseline="central"
                                            fill={d.inkOnAccent}
                                            className="rx-wheel-slice-letter"
                                        >
                                            {d.code}
                                        </text>
                                        <text
                                            x="280"
                                            y={isCurrent ? '130' : '138'}
                                            textAnchor="middle"
                                            dominantBaseline="central"
                                            fill={d.inkOnAccent}
                                            className="rx-wheel-slice-short"
                                        >
                                            {d.short}
                                        </text>
                                    </g>
                                </g>
                            );
                        })}
                    </g>

                    {/* Stationary Central Hub */}
                    <circle
                        cx="280"
                        cy="280"
                        r="94"
                        fill="#17102F"
                        stroke="#FFFFFF"
                        strokeWidth="4"
                    />
                    <circle
                        cx="280"
                        cy="280"
                        r="84"
                        fill="none"
                        stroke={active.accent}
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                    />
                    <text
                        x="280"
                        y="258"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={active.accent}
                        className="rx-wheel-hub-letter"
                    >
                        {active.code}
                    </text>
                    <text
                        x="280"
                        y="306"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        className="rx-wheel-hub-label"
                    >
                        {active.label.toUpperCase()}
                    </text>
                    <text
                        x="280"
                        y="328"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="rgba(255,255,255,0.62)"
                        className="rx-wheel-hub-index"
                    >
                        {active.indexNum} / 06
                    </text>

                    {/* Top 12-o'clock Swiss Selection Pointer */}
                    <polygon
                        points="280,44 298,10 280,19 262,10"
                        fill={active.accent}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                    />
                </svg>
            </div>

            {!isPeeking && (
                <div
                    className="rx-wheel-dock"
                    role="tablist"
                    aria-label="Pilih dimensi personaliti RIASEC"
                >
                    {dimensions.map((d, idx) => {
                        const isSelected = selectedIdx === idx;
                        return (
                            <button
                                key={d.code}
                                id={`rx-tab-${uid}-${idx}`}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                tabIndex={isSelected ? 0 : -1}
                                className={`rx-dock-btn ${isSelected ? 'is-active' : ''}`}
                                style={{
                                    '--btn-accent': d.accent,
                                    '--btn-ink': d.inkOnAccent,
                                }}
                                onClick={() => onSelect(idx)}
                                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                            >
                                <span className="rx-dock-code">{d.code}</span>
                                <span className="rx-dock-short">{d.short}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
