import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Compass, Briefcase, GraduationCap } from 'lucide-react';

function AtmosphereBackdrop({ atmosphere, accent, secondary }) {
    if (atmosphere === 'industrial') {
        return (
            <svg className="rx-atmo-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <pattern id="rx-pat-r" width="48" height="48" patternUnits="userSpaceOnUse">
                        <path d="M 48 0 L 0 0 0 48" fill="none" stroke={accent} strokeWidth="0.8" opacity="0.22" />
                    </pattern>
                </defs>
                <rect width="900" height="700" fill="url(#rx-pat-r)" />
                <polygon points="620,0 900,0 900,280" fill={accent} opacity="0.12" />
                <path d="M580 540 L760 360 L820 420 L640 600 Z" fill="none" stroke={accent} strokeWidth="3" opacity="0.35" />
                <circle cx="760" cy="180" r="95" fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="10 8" opacity="0.3" />
            </svg>
        );
    }

    if (atmosphere === 'scientific') {
        return (
            <svg className="rx-atmo-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <pattern id="rx-pat-i" width="40" height="40" patternUnits="userSpaceOnUse">
                        <circle cx="2" cy="2" r="1.5" fill={secondary} opacity="0.32" />
                    </pattern>
                </defs>
                <rect width="900" height="700" fill="url(#rx-pat-i)" />
                <ellipse cx="730" cy="220" rx="220" ry="75" transform="rotate(-24 730 220)" fill="none" stroke={accent} strokeWidth="2.2" opacity="0.48" />
                <ellipse cx="730" cy="220" rx="220" ry="75" transform="rotate(34 730 220)" fill="none" stroke={secondary} strokeWidth="1.8" opacity="0.4" />
                <circle cx="730" cy="220" r="14" fill={secondary} opacity="0.7" />
                <circle cx="560" cy="520" r="6" fill={accent} opacity="0.8" />
                <line x1="560" y1="520" x2="730" y2="220" stroke={accent} strokeWidth="1.2" strokeDasharray="4 6" opacity="0.4" />
            </svg>
        );
    }

    if (atmosphere === 'artistic') {
        return (
            <svg className="rx-atmo-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <path
                    d="M520 -40 C660 120, 480 260, 740 340 C920 395, 760 620, 920 710"
                    fill="none"
                    stroke={accent}
                    strokeWidth="44"
                    strokeLinecap="round"
                    opacity="0.16"
                />
                <path
                    d="M460 120 C620 40, 700 260, 880 180"
                    fill="none"
                    stroke={secondary}
                    strokeWidth="4"
                    strokeDasharray="14 10"
                    opacity="0.45"
                />
                <polygon
                    points="770,95 792,155 855,155 804,192 823,252 770,216 717,252 736,192 685,155 748,155"
                    fill="none"
                    stroke={secondary}
                    strokeWidth="2.5"
                    opacity="0.42"
                />
            </svg>
        );
    }

    if (atmosphere === 'social') {
        return (
            <svg className="rx-atmo-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <circle cx="760" cy="240" r="70" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.45" />
                <circle cx="760" cy="240" r="140" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.32" />
                <circle cx="760" cy="240" r="215" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="8 10" opacity="0.24" />
                <circle cx="760" cy="240" r="290" fill="none" stroke={secondary} strokeWidth="1.2" opacity="0.2" />
                <circle cx="635" cy="495" r="46" fill={accent} opacity="0.12" />
            </svg>
        );
    }

    if (atmosphere === 'enterprising') {
        return (
            <svg className="rx-atmo-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <line x1="480" y1="700" x2="900" y2="120" stroke={accent} strokeWidth="26" opacity="0.1" />
                <line x1="560" y1="700" x2="940" y2="180" stroke={accent} strokeWidth="10" opacity="0.18" />
                <line x1="630" y1="700" x2="980" y2="230" stroke={secondary} strokeWidth="4" opacity="0.38" />
                <polygon points="780,75 860,75 860,155 836,155 836,115 745,206 728,189 819,98 780,98" fill={accent} opacity="0.35" />
            </svg>
        );
    }

    return (
        <svg className="rx-atmo-svg" viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <pattern id="rx-pat-c" width="56" height="56" patternUnits="userSpaceOnUse">
                    <path d="M 56 0 L 0 0 0 56" fill="none" stroke={accent} strokeWidth="1" opacity="0.24" />
                    <path d="M 28 22 V 34 M 22 28 H 34" stroke={secondary} strokeWidth="1.2" opacity="0.35" />
                </pattern>
            </defs>
            <rect width="900" height="700" fill="url(#rx-pat-c)" />
            <rect x="610" y="70" width="210" height="210" fill="none" stroke={accent} strokeWidth="3" opacity="0.45" />
            <rect x="646" y="106" width="210" height="210" fill="none" stroke={secondary} strokeWidth="2" opacity="0.3" />
        </svg>
    );
}

export default function PersonalityEditorialProfile({ dimension }) {
    return (
        <div
            className="rx-profile-canvas"
            style={{
                '--dim-accent': dimension.accent,
                '--dim-accent-soft': dimension.accentSoft,
                '--dim-accent-glow': dimension.accentGlow,
                '--dim-ink': dimension.inkOnAccent,
                '--dim-secondary': dimension.secondary,
            }}
        >
            <AtmosphereBackdrop
                atmosphere={dimension.atmosphere}
                accent={dimension.accent}
                secondary={dimension.secondary}
            />

            {/* Huruf Latar Gergasi Gaya Majalah */}
            <div className="rx-giant-initial" key={`glyph-${dimension.code}`} aria-hidden="true">
                {dimension.code}
            </div>

            <div className="rx-profile-inner" key={`content-${dimension.code}`}>
                {/* Bar Atas Dimensi & Contoh Kod */}
                <div className="rx-profile-masthead">
                    <span className="rx-issue-badge">
                        DIMENSI {dimension.indexNum} / 06
                    </span>
                    <span className="rx-holland-chip">
                        CONTOH {dimension.hollandSample}
                    </span>
                </div>

                {/* Tajuk Besar Personaliti */}
                <div className="rx-profile-headline-block">
                    <h2 className="rx-profile-title">
                        {dimension.label.toUpperCase()}
                    </h2>
                    <p className="rx-profile-manifesto">{dimension.manifesto}</p>
                    <p className="rx-profile-tagline">{dimension.tagline}</p>
                </div>

                {/* Huraian Penuh Personaliti */}
                <p className="rx-profile-summary">{dimension.summary}</p>

                {/* Grid Ciri Personaliti & Kerjaya Serasi */}
                <div className="rx-profile-meta-grid">
                    <div className="rx-meta-column">
                        <div className="rx-meta-heading">
                            <Compass size={15} aria-hidden="true" />
                            <span>CIRI PERSONALITI</span>
                        </div>
                        <ul className="rx-traits-list">
                            {dimension.traits.map((trait, idx) => (
                                <li key={trait} className="rx-trait-item">
                                    <span className="rx-trait-num">0{idx + 1}</span>
                                    <span>{trait}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rx-meta-column">
                        <div className="rx-meta-heading">
                            <Briefcase size={15} aria-hidden="true" />
                            <span>CONTOH KERJAYA SERASI</span>
                        </div>
                        <ul className="rx-careers-list">
                            {dimension.careers.map((career) => (
                                <li key={career} className="rx-career-item">
                                    <span className="rx-career-bullet" aria-hidden="true" />
                                    <span>{career}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Contoh Padanan Kursus IPTA */}
                <div className="rx-courses-block">
                    <div className="rx-courses-header">
                        <div className="rx-meta-heading">
                            <GraduationCap size={16} aria-hidden="true" />
                            <span>CONTOH PADANAN KURSUS IPTA ({dimension.label.toUpperCase()})</span>
                        </div>
                        <Link href="/directory" className="rx-inline-explore-link">
                            <span>LIHAT 256+ KURSUS</span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="rx-courses-grid">
                        {dimension.matches.map((course, idx) => (
                            <article
                                key={course.name}
                                className="rx-course-card"
                                style={{ '--card-delay': `${idx * 90}ms` }}
                            >
                                <div className="rx-course-top">
                                    <div className="rx-course-score-wrap">
                                        <strong className="rx-course-pct">{course.score}%</strong>
                                        <span className="rx-course-match-tag">SERASI</span>
                                    </div>
                                    <span className="rx-course-rank">IPTA #{idx + 1}</span>
                                </div>

                                <h3 className="rx-course-name">{course.name}</h3>
                                <p className="rx-course-uni">{course.uni}</p>

                                <div
                                    className="rx-meter-track"
                                    role="progressbar"
                                    aria-valuenow={course.score}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label={`Keserasian ${course.name}: ${course.score} peratus`}
                                >
                                    <div
                                        className="rx-meter-fill"
                                        style={{ '--target-scale': course.score / 100 }}
                                    />
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
