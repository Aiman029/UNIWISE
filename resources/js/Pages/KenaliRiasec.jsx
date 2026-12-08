import React, { useState, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import LandingLayout from '@/Components/LandingLayout';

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

const RIASEC_DIMENSIONS = [
    {
        code: 'R',
        short: 'REAL',
        label: 'Realistik',
        english: 'Realistic',
        tagline: 'Praktikal, Teknikal & Mekanikal',
        hollandSample: 'KOD: R-I-C',
        sliceStart: '#f59e0b',
        sliceEnd: '#d97706',
        summary:
            'Individu Realistik gemar aktiviti praktikal, pengendalian mesin, peralatan makmal, pembinaan, kejuruteraan, atau kerja teknikal di lapangan.',
        traits: ['Kemahiran Hands-On', 'Peralatan & Mesin', 'Teknologi & Bengkel', 'Penyelesaian Fizikal'],
        careers: ['Jurutera Mekanikal / Awam', 'Teknologis Automotif & TVET', 'Arkitek & Ukur Bahan', 'Pakar Rangkaian'],
        matches: [
            { name: 'Diploma Kejuruteraan Mekanikal', uni: 'Politeknik Ungku Omar · TVET', score: 95 },
            { name: 'Asasi Kejuruteraan', uni: 'Universiti Teknologi Malaysia (UTM) · Asasi', score: 91 },
        ],
    },
    {
        code: 'I',
        short: 'INVES',
        label: 'Investigatif',
        english: 'Investigative',
        tagline: 'Analitikal, Saintifik & Penyelidikan',
        hollandSample: 'KOD: I-R-A',
        sliceStart: '#8b5cf6',
        sliceEnd: '#6d28d9',
        summary:
            'Individu Investigatif cenderung meneroka fenomena sains, menganalisis data kompleks, menulis kod perisian, dan menyelesaikan masalah berasaskan bukti.',
        traits: ['Pemikiran Logik & Kritis', 'Eksperimen & Sains', 'Sains Komputer & Data', 'Kajian Perubatan'],
        careers: ['Saintis Data & Jurutera Perisian', 'Doktor Perubatan & Farmasi', 'Penyelidik Bioteknologi', 'Penganalisis Sistem'],
        matches: [
            { name: 'Asasi Sains Hayat', uni: 'Universiti Malaya (UM) · Asasi IPTA', score: 96 },
            { name: 'Diploma Sains Komputer', uni: 'UiTM · Diploma IPTA', score: 92 },
        ],
    },
    {
        code: 'A',
        short: 'ARTIS',
        label: 'Artistik',
        english: 'Artistic',
        tagline: 'Kreatif, Ekspresif & Reka Bentuk',
        hollandSample: 'KOD: A-I-S',
        sliceStart: '#ec4899',
        sliceEnd: '#be185d',
        summary:
            'Individu Artistik menghargai keaslian idea, estetika visual, penulisan kreatif, muzik, seni bina, serta inovasi media digital tanpa kongkongan rutin kaku.',
        traits: ['Imaginasi & Rekaan Visual', 'UI/UX & Multimedia', 'Seni Bina & Animasi', 'Komunikasi Kreatif'],
        careers: ['Pereka UI/UX & Grafik', 'Animator & Pengarah Kreatif', 'Arkitek Reka Bentuk', 'Penerbit Media Digital'],
        matches: [
            { name: 'Diploma Seni Reka Grafik & Media Digital', uni: 'UiTM · Diploma IPTA', score: 95 },
            { name: 'Diploma Reka Bentuk Permainan & Animasi', uni: 'UPSI · Diploma IPTA', score: 91 },
        ],
    },
    {
        code: 'S',
        short: 'SOSIAL',
        label: 'Sosial',
        english: 'Social',
        tagline: 'Membimbing, Mendidik & Prihatin',
        hollandSample: 'KOD: S-A-E',
        sliceStart: '#14b8a6',
        sliceEnd: '#0f766e',
        summary:
            'Individu Sosial mendapat kepuasan apabila mengajar, merawat, memberi kaunseling, berinteraksi secara empati, dan membangunkan kesejahteraan masyarakat.',
        traits: ['Empati & Komunikasi', 'Pendidikan & Latihan', 'Kesihatan & Kejururawatan', 'Pembangunan Komuniti'],
        careers: ['Guru & Pensyarah', 'Kaunselor Berdaftar', 'Jururawat & Pegawai Kesihatan', 'Pegawai Psikologi'],
        matches: [
            { name: 'Diploma Kejururawatan', uni: 'UKM / UiTM · Diploma IPTA', score: 94 },
            { name: 'Diploma Bimbingan & Kaunseling', uni: 'UPSI · Diploma IPTA', score: 90 },
        ],
    },
    {
        code: 'E',
        short: 'ENTER',
        label: 'Enterprising',
        english: 'Enterprising (Keusahawanan)',
        tagline: 'Kepimpinan, Strategik & Rundingan',
        hollandSample: 'KOD: E-S-C',
        sliceStart: '#f97316',
        sliceEnd: '#c2410c',
        summary:
            'Individu Enterprising berkeyakinan memimpin pasukan, merangka strategi perniagaan, berhujah secara meyakinkan, dan mengambil inisiatif keusahawanan.',
        traits: ['Kepimpinan & Pengaruh', 'Keusahawanan & Jualan', 'Perundangan & Polisi', 'Pengurusan Projek'],
        careers: ['Peguam & Penasihat Undang-Undang', 'Pengurus Perniagaan & Pemasaran', 'Usahawan Teknologi', 'Pegawai Tadbir'],
        matches: [
            { name: 'Asasi Undang-Undang', uni: 'UiTM Dengkil · Asasi IPTA', score: 95 },
            { name: 'Diploma Pengajian Perniagaan', uni: 'Politeknik / UiTM · Diploma', score: 91 },
        ],
    },
    {
        code: 'C',
        short: 'KONV',
        label: 'Konvensional',
        english: 'Conventional',
        tagline: 'Sistematik, Teliti & Terancang',
        hollandSample: 'KOD: C-E-I',
        sliceStart: '#3b82f6',
        sliceEnd: '#1d4ed8',
        summary:
            'Individu Konvensional cemerlang dalam pengurusan rekod kewangan, audit, perakaunan, pentadbiran data berstruktur, dan pematuhan piawaian yang tepat.',
        traits: ['Ketepatan Angka & Data', 'Perakaunan & Kewangan', 'Organisasi Dokumen', 'Kewangan & Perbankan'],
        careers: ['Akauntan Bertauliah & Juruaudit', 'Pegawai Perbankan & Aktuari', 'Pengurus Rekod & Maklumat', 'Pentadbir Sistem'],
        matches: [
            { name: 'Diploma Perakaunan', uni: 'UiTM · Diploma IPTA', score: 96 },
            { name: 'Diploma Pengurusan Maklumat', uni: 'UniSZA / UiTM · Diploma IPTA', score: 92 },
        ],
    },
];

export default function KenaliRiasec() {
    const [selectedIdx, setSelectedIdx] = useState(1); // Default: I (Investigatif)
    const [wheelRotation, setWheelRotation] = useState(-90); // Center index 1 at 12 o'clock
    const explorerRef = useRef(null);

    const selectDimension = (targetIdx, scrollToExplorer = false) => {
        setSelectedIdx(targetIdx);
        const targetBase = -(targetIdx * 60 + 30);
        let diff = (targetBase - (wheelRotation % 360)) % 360;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        setWheelRotation((prev) => prev + diff);

        if (scrollToExplorer) {
            explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    const active = RIASEC_DIMENSIONS[selectedIdx];

    return (
        <LandingLayout
            activePage="riasec"
            glideNav={false}
            footerTag="KENALI RIASEC · IMKS 2013 · UNIWISE"
        >
            <Head title="Kenali RIASEC & IMKS 2013 — UniWise" />

            {/* 1. Editorial Hero */}
            <header className="uw-canva-hero" style={{ paddingBottom: '48px' }}>
                <div className="uw-container">
                    <span className="uw-eyebrow">00 / Psikometrik Kerjaya Holland</span>
                    <h1 className="uw-display-title">
                        Kenali <span className="uw-accent-gradient">RIASEC</span> &amp; IMKS 2013
                    </h1>
                    <p className="uw-canva-hero-sub" style={{ marginBottom: '28px' }}>
                        Teori Pemilihan Kerjaya Dr. John L. Holland membahagikan personaliti manusia kepada enam
                        dimensi utama — <strong>R, I, A, S, E, dan C</strong>. Melalui instrumen rasmi{' '}
                        <strong>Inventori Minat Kerjaya Sidek (IMKS 2013)</strong>, UniWise mengenal pasti gabungan
                        Kod 3-Huruf anda untuk memadankan kursus IPTA yang paling serasi.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <Link href="/register" className="uw-btn uw-btn-purple uw-btn-lg">
                            Ambil Ujian IMKS Percuma →
                        </Link>
                        <Link href="/directory" className="uw-btn uw-btn-outline uw-btn-lg">
                            Lihat Direktori 256+ Kursus
                        </Link>
                    </div>
                </div>
            </header>

            {/* 2. Interactive 6-Dimension Wheel & IPTA Match Spotlight */}
            <section className="uw-section" style={{ paddingTop: '24px' }} ref={explorerRef}>
                <div className="uw-container">
                    <div className="uw-riasec-explorer-grid">
                        {/* Left: Interactive Rotating Holland Wheel + [R][I][A][S][E][C] Pills */}
                        <div className="uw-riasec-wheel-panel">
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    paddingBottom: '14px',
                                    borderBottom: '1px solid rgba(255,255,255,0.12)',
                                }}
                            >
                                <div>
                                    <div
                                        style={{
                                            fontFamily: 'var(--uw-font-display)',
                                            fontWeight: 700,
                                            fontSize: '16px',
                                        }}
                                    >
                                        Roda Heksagon RIASEC
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.68)' }}>
                                        Klik potongan roda atau huruf di bawah
                                    </div>
                                </div>
                                <span
                                    style={{
                                        fontFamily: 'var(--uw-font-mono)',
                                        fontSize: '10px',
                                        letterSpacing: '0.12em',
                                        padding: '5px 10px',
                                        borderRadius: '999px',
                                        background: 'rgba(245, 158, 11, 0.18)',
                                        border: '1px solid rgba(245, 158, 11, 0.35)',
                                        color: '#fcd34d',
                                    }}
                                >
                                    IMKS 2013
                                </span>
                            </div>

                            {/* SVG Wheel */}
                            <div style={{ display: 'flex', justifyContent: 'center', padding: '22px 0' }}>
                                <svg
                                    viewBox="0 0 280 280"
                                    style={{
                                        width: '100%',
                                        maxWidth: '260px',
                                        height: 'auto',
                                        overflow: 'visible',
                                        userSelect: 'none',
                                    }}
                                >
                                    <defs>
                                        {RIASEC_DIMENSIONS.map((d) => (
                                            <linearGradient
                                                key={`uw-grad-${d.code}`}
                                                id={`uw-grad-${d.code}`}
                                                x1="0%"
                                                y1="0%"
                                                x2="100%"
                                                y2="100%"
                                            >
                                                <stop offset="0%" stopColor={d.sliceStart} />
                                                <stop offset="100%" stopColor={d.sliceEnd} />
                                            </linearGradient>
                                        ))}
                                    </defs>

                                    <circle
                                        cx="140"
                                        cy="140"
                                        r="133"
                                        fill="rgba(255,255,255,0.04)"
                                        stroke="rgba(255,255,255,0.16)"
                                        strokeWidth="2"
                                    />

                                    <g
                                        style={{
                                            transformOrigin: '140px 140px',
                                            transform: `rotate(${wheelRotation}deg)`,
                                            transition: 'transform 0.55s cubic-bezier(0.34, 1.25, 0.64, 1)',
                                        }}
                                    >
                                        {RIASEC_DIMENSIONS.map((d, idx) => {
                                            const startAngle = idx * 60 + 2;
                                            const endAngle = (idx + 1) * 60 - 2;
                                            const midAngle = idx * 60 + 30;
                                            const isCurrent = selectedIdx === idx;
                                            const pathData = describeArc(140, 140, 56, 125, startAngle, endAngle);

                                            return (
                                                <g
                                                    key={d.code}
                                                    onClick={() => selectDimension(idx)}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <path
                                                        d={pathData}
                                                        fill={`url(#uw-grad-${d.code})`}
                                                        stroke={isCurrent ? '#ffffff' : 'rgba(255,255,255,0.3)'}
                                                        strokeWidth={isCurrent ? 3 : 1}
                                                        opacity={isCurrent ? 1 : 0.78}
                                                    />
                                                    <g transform={`rotate(${midAngle} 140 140)`}>
                                                        <text
                                                            x="140"
                                                            y="43"
                                                            textAnchor="middle"
                                                            dominantBaseline="central"
                                                            fill="#ffffff"
                                                            style={{
                                                                fontFamily: 'var(--uw-font-chunky)',
                                                                fontSize: '19px',
                                                                fontWeight: 900,
                                                            }}
                                                        >
                                                            {d.code}
                                                        </text>
                                                        <text
                                                            x="140"
                                                            y="60"
                                                            textAnchor="middle"
                                                            dominantBaseline="central"
                                                            fill="rgba(255,255,255,0.92)"
                                                            style={{
                                                                fontFamily: 'var(--uw-font-mono)',
                                                                fontSize: '8px',
                                                                fontWeight: 500,
                                                            }}
                                                        >
                                                            {d.short}
                                                        </text>
                                                    </g>
                                                </g>
                                            );
                                        })}
                                    </g>

                                    {/* Stationary Center Hub */}
                                    <circle
                                        cx="140"
                                        cy="140"
                                        r="50"
                                        fill="#120e2e"
                                        stroke="#ffffff"
                                        strokeWidth="2.5"
                                    />
                                    <text
                                        x="140"
                                        y="128"
                                        textAnchor="middle"
                                        dominantBaseline="central"
                                        fill="#fbbf24"
                                        style={{
                                            fontFamily: 'var(--uw-font-chunky)',
                                            fontSize: '26px',
                                            fontWeight: 900,
                                        }}
                                    >
                                        {active.code}
                                    </text>
                                    <text
                                        x="140"
                                        y="151"
                                        textAnchor="middle"
                                        dominantBaseline="central"
                                        fill="#ffffff"
                                        style={{
                                            fontFamily: 'var(--uw-font-display)',
                                            fontSize: '11px',
                                            fontWeight: 700,
                                        }}
                                    >
                                        {active.label}
                                    </text>

                                    {/* Top 12-o'clock Pointer */}
                                    <polygon
                                        points="140,22 149,5 140,9 131,5"
                                        fill="#fbbf24"
                                        stroke="#ffffff"
                                        strokeWidth="1.5"
                                    />
                                </svg>
                            </div>

                            {/* 6 Pill Buttons */}
                            <div className="uw-riasec-pills-bar" role="tablist" aria-label="Dimensi Holland RIASEC">
                                {RIASEC_DIMENSIONS.map((d, idx) => (
                                    <button
                                        key={d.code}
                                        type="button"
                                        role="tab"
                                        aria-selected={selectedIdx === idx}
                                        className={`uw-riasec-pill-btn ${selectedIdx === idx ? 'is-active' : ''}`}
                                        onClick={() => selectDimension(idx)}
                                    >
                                        {d.code}
                                        <small>{d.short}</small>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Right: Active Dimension Details & Sample IPTA Programme Matches */}
                        <div className="uw-riasec-detail-card">
                            <div>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '12px',
                                        flexWrap: 'wrap',
                                        marginBottom: '12px',
                                    }}
                                >
                                    <span className="uw-step-pill" style={{ marginBottom: 0 }}>
                                        Dimensi {selectedIdx + 1} / 6 · {active.english}
                                    </span>
                                    <span
                                        style={{
                                            fontFamily: 'var(--uw-font-mono)',
                                            fontSize: '11.5px',
                                            fontWeight: 600,
                                            color: 'var(--uw-indigo-mid)',
                                        }}
                                    >
                                        Contoh {active.hollandSample}
                                    </span>
                                </div>

                                <h2
                                    className="uw-display-title"
                                    style={{
                                        fontSize: 'clamp(28px, 3.2vw, 38px)',
                                        color: 'var(--uw-indigo-deep)',
                                        marginBottom: '6px',
                                    }}
                                >
                                    {active.code} — {active.label}
                                </h2>
                                <div
                                    style={{
                                        fontSize: '14.5px',
                                        fontWeight: 600,
                                        color: 'var(--uw-purple-primary)',
                                        marginBottom: '14px',
                                    }}
                                >
                                    {active.tagline}
                                </div>
                                <p style={{ fontSize: '15px', color: 'var(--uw-ink-muted)', marginBottom: '18px' }}>
                                    {active.summary}
                                </p>

                                {/* Strengths & Career Chips */}
                                <div style={{ marginBottom: '16px' }}>
                                    <div
                                        style={{
                                            fontFamily: 'var(--uw-font-mono)',
                                            fontSize: '10.5px',
                                            letterSpacing: '0.14em',
                                            textTransform: 'uppercase',
                                            color: 'var(--uw-ink-muted)',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        Contoh Kerjaya Serasi
                                    </div>
                                    <div className="uw-route-programs">
                                        {active.careers.map((career) => (
                                            <span key={career}>{career}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Sample Matched IPTA Programmes */}
                            <div>
                                <div
                                    style={{
                                        fontFamily: 'var(--uw-font-mono)',
                                        fontSize: '10.5px',
                                        letterSpacing: '0.14em',
                                        textTransform: 'uppercase',
                                        color: 'var(--uw-purple-primary)',
                                        marginBottom: '10px',
                                    }}
                                >
                                    Contoh Padanan Kursus IPTA ({active.label})
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {active.matches.map((m) => (
                                        <div key={m.name} className="uw-riasec-match-item">
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'baseline',
                                                    gap: '12px',
                                                }}
                                            >
                                                <div>
                                                    <div
                                                        style={{
                                                            fontFamily: 'var(--uw-font-display)',
                                                            fontWeight: 700,
                                                            fontSize: '15px',
                                                            color: 'var(--uw-indigo-deep)',
                                                        }}
                                                    >
                                                        {m.name}
                                                    </div>
                                                    <div
                                                        style={{
                                                            fontSize: '12px',
                                                            color: 'var(--uw-ink-muted)',
                                                        }}
                                                    >
                                                        {m.uni}
                                                    </div>
                                                </div>
                                                <span
                                                    style={{
                                                        fontFamily: 'var(--uw-font-chunky)',
                                                        fontWeight: 900,
                                                        fontSize: '20px',
                                                        color: '#d97706',
                                                    }}
                                                >
                                                    {m.score}%
                                                </span>
                                            </div>
                                            <div className="uw-riasec-bar-track">
                                                <div
                                                    className="uw-riasec-bar-fill"
                                                    style={{ width: `${m.score}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. IMKS 2013 Numbers Strip */}
            <section className="uw-impact-strip">
                <div className="uw-container uw-impact-grid">
                    <div className="uw-impact-item">
                        <strong>170</strong>
                        <span>Jumlah Item IMKS 2013</span>
                    </div>
                    <div className="uw-impact-item">
                        <strong>85 + 85</strong>
                        <span>Tema Aktiviti &amp; Nama Pekerjaan</span>
                    </div>
                    <div className="uw-impact-item">
                        <strong>17</strong>
                        <span>Kluster Kerjaya Sidek</span>
                    </div>
                    <div className="uw-impact-item">
                        <strong>3-Huruf</strong>
                        <span>Kod Gabungan Holland Anda</span>
                    </div>
                </div>
            </section>

            {/* 4. Struktur Ujian IMKS 2013 (Bahagian A & B) */}
            <section className="uw-section">
                <div className="uw-container">
                    <div className="uw-section-head-center">
                        <span className="uw-eyebrow">01 / Instrumen IMKS 2013</span>
                        <h2 className="uw-display-title uw-section-title">
                            Bagaimana kod <span className="uw-accent-gradient">3-huruf anda</span> ditentukan?
                        </h2>
                        <p className="uw-section-sub">
                            Tidak perlu fikirkan gred semasa menjawab — hanya pilih Ya atau Tidak mengikut minat
                            sebenar anda.
                        </p>
                    </div>

                    <div className="uw-two-step-grid">
                        <div className="uw-step-plan-card">
                            <span className="uw-step-pill">Bahagian A · Item 1 – 85</span>
                            <h3>Tema &amp; Aktiviti Pekerjaan</h3>
                            <p>
                                Mengukur sejauh mana anda menyukai aktiviti harian tertentu — contohnya membaiki
                                peralatan elektronik, menganalisis eksperimen sains, melukis grafik atau membimbing
                                rakan.
                            </p>
                        </div>

                        <div className="uw-step-plan-card step-two">
                            <span className="uw-step-pill">Bahagian B · Item 86 – 170</span>
                            <h3>Nama &amp; Bidang Kerjaya</h3>
                            <p>
                                Mengukur tarikan anda terhadap kerjaya sebenar merentasi 17 kluster kerjaya Malaysia.
                                Tiga skor dimensi tertinggi membentuk Kod Tiga-Mata Holland (seperti I-R-A atau S-E-C).
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Kesemua 6 Dimensi Sepintas Lalu */}
            <section className="uw-section uw-section-soft">
                <div className="uw-container">
                    <div className="uw-section-head-center">
                        <span className="uw-eyebrow">02 / Perbandingan Pantas</span>
                        <h2 className="uw-display-title uw-section-title">
                            Enam dimensi <span className="uw-accent-gradient">personaliti</span> sepintas lalu.
                        </h2>
                    </div>

                    <div className="uw-dim-grid-6">
                        {RIASEC_DIMENSIONS.map((d, idx) => (
                            <button
                                key={d.code}
                                type="button"
                                onClick={() => selectDimension(idx, true)}
                                className={`uw-dim-summary-card ${selectedIdx === idx ? 'is-selected' : ''}`}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '16px',
                                    }}
                                >
                                    <div
                                        className="uw-value-icon"
                                        style={{
                                            marginBottom: 0,
                                            background: `linear-gradient(135deg, ${d.sliceStart}, ${d.sliceEnd})`,
                                        }}
                                    >
                                        {d.code}
                                    </div>
                                    <span className="uw-card-num" style={{ marginBottom: 0 }}>
                                        {d.hollandSample}
                                    </span>
                                </div>

                                <h3
                                    style={{
                                        fontFamily: 'var(--uw-font-display)',
                                        fontSize: '21px',
                                        fontWeight: 700,
                                        color: 'var(--uw-indigo-deep)',
                                        marginBottom: '6px',
                                    }}
                                >
                                    {d.label}
                                </h3>
                                <p
                                    style={{
                                        fontSize: '14px',
                                        color: 'var(--uw-ink-muted)',
                                        marginBottom: '14px',
                                    }}
                                >
                                    {d.summary}
                                </p>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {d.traits.slice(0, 3).map((tr) => (
                                        <span
                                            key={tr}
                                            style={{
                                                fontSize: '11.5px',
                                                padding: '4px 10px',
                                                borderRadius: '999px',
                                                background: 'var(--uw-bg-canvas)',
                                                border: '1px solid var(--uw-border)',
                                                color: 'var(--uw-indigo-mid)',
                                            }}
                                        >
                                            {tr}
                                        </span>
                                    ))}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* 6. CTA Banner */}
            <section className="uw-section">
                <div className="uw-container">
                    <div className="uw-contact-cta">
                        <div>
                            <h2>Sedia untuk mengetahui Kod 3-Huruf Holland anda?</h2>
                            <p>
                                Daftar masuk akaun percuma untuk mengisi gred SPM, menjawab 170 item IMKS 2013, dan
                                melihat senarai kursus IPTA yang sepadan dengan merit serta minat anda.
                            </p>
                        </div>
                        <div className="uw-contact-actions">
                            <Link href="/directory" className="uw-btn uw-btn-outline uw-btn-lg">
                                Terokai Direktori IPTA
                            </Link>
                            <Link href="/register" className="uw-btn uw-btn-purple uw-btn-lg">
                                Mula Ujian Sekarang →
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
}
