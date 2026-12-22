import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Compass, ShieldCheck } from 'lucide-react';
import LandingLayout from '@/Components/LandingLayout';
import '../../css/about-editorial.css';

function IconCodeMaze() {
    return (
        <svg viewBox="0 0 44 44" width="44" height="44" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="ab-grad-maze" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#4338ca" />
                </linearGradient>
            </defs>
            <rect width="44" height="44" rx="13" fill="#f3e8ff" />
            <rect x="9" y="10" width="11" height="11" rx="3" fill="url(#ab-grad-maze)" opacity="0.92" />
            <rect x="24" y="10" width="11" height="11" rx="3" fill="#c4b5fd" />
            <rect x="9" y="24" width="11" height="11" rx="3" fill="#fcd34d" opacity="0.9" />
            <rect x="24" y="24" width="11" height="11" rx="3" fill="url(#ab-grad-maze)" opacity="0.45" />
            <circle cx="29.5" cy="29.5" r="2.6" fill="#4338ca" />
        </svg>
    );
}

function IconTrueIdentity() {
    return (
        <svg viewBox="0 0 44 44" width="44" height="44" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="ab-grad-id" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9333ea" />
                    <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
            </defs>
            <rect width="44" height="44" rx="13" fill="#fdf2f8" />
            <circle cx="22" cy="17" r="6" fill="url(#ab-grad-id)" />
            <path d="M11 33c1.6-5.2 5.9-8.2 11-8.2s9.4 3 11 8.2" fill="#c4b5fd" opacity="0.65" />
            <path d="M31.5 11.5l1.1 2.5 2.5 1.1-2.5 1.1-1.1 2.5-1.1-2.5-2.5-1.1 2.5-1.1 1.1-2.5z" fill="#f59e0b" />
        </svg>
    );
}

function IconVerifiedCheck() {
    return (
        <svg viewBox="0 0 44 44" width="44" height="44" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="ab-grad-check" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="100%" stopColor="#2563eb" />
                </linearGradient>
            </defs>
            <rect width="44" height="44" rx="13" fill="#ecfdf5" />
            <path
                d="M22 8l11 4.2v8.8c0 7.4-4.7 13.6-11 15.8C15.7 34.6 11 28.4 11 21v-8.8L22 8z"
                fill="url(#ab-grad-check)"
                opacity="0.18"
            />
            <path
                d="M22 10.5l8.8 3.4v7c0 6-3.7 11-8.8 13-5.1-2-8.8-7-8.8-13v-7L22 10.5z"
                stroke="url(#ab-grad-check)"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <path
                d="M17.5 21.8l3.1 3.1 6-6.2"
                stroke="#0f766e"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function IconMeritScale() {
    return (
        <svg viewBox="0 0 48 48" width="48" height="48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="ab-grad-scale" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#4338ca" />
                </linearGradient>
            </defs>
            <rect width="48" height="48" rx="14" fill="#ede9fe" />
            <path d="M24 10v24" stroke="url(#ab-grad-scale)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M13 17h22" stroke="url(#ab-grad-scale)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M16 34h16" stroke="#4338ca" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M14 17l-4.5 9h9L14 17z" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M34 17l-4.5 9h9L34 17z" fill="#fde68a" stroke="#d97706" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="24" cy="11" r="2.8" fill="#f59e0b" />
        </svg>
    );
}

function IconHollandCompass() {
    return (
        <svg viewBox="0 0 48 48" width="48" height="48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="ab-grad-compass" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
            </defs>
            <rect width="48" height="48" rx="14" fill="#eff6ff" />
            <polygon
                points="24,8 37.8,16 37.8,32 24,40 10.2,32 10.2,16"
                fill="url(#ab-grad-compass)"
                opacity="0.16"
                stroke="url(#ab-grad-compass)"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <polygon points="24,14 28,24 24,34 20,24" fill="#c4b5fd" />
            <polygon points="24,14 28,24 24,24" fill="#f59e0b" />
            <polygon points="24,14 20,24 24,24" fill="#7c3aed" />
            <circle cx="24" cy="24" r="2.5" fill="#18133d" />
        </svg>
    );
}

function IconUpuPathway() {
    return (
        <svg viewBox="0 0 48 48" width="48" height="48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="ab-grad-path" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#db2777" />
                    <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
            </defs>
            <rect width="48" height="48" rx="14" fill="#fdf2f8" />
            <circle cx="24" cy="24" r="14" fill="#fbcfe8" opacity="0.45" />
            <circle cx="24" cy="24" r="9.5" stroke="url(#ab-grad-path)" strokeWidth="2.2" />
            <circle cx="24" cy="24" r="4.5" fill="url(#ab-grad-path)" />
            <path d="M24 24l11-11" stroke="#18133d" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M31 13h4v4" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

const DILEMMA_COMPARISONS = [
    {
        tag: 'MASALAH 1',
        Icon: IconCodeMaze,
        title: 'Keliru dengan ratusan kod program UPU',
        solutionLabel: 'Penyelesaian UniWise:',
        solution:
            'Setiap daripada 243 program unik dipetakan kepada 2 hingga 3 dimensi minat RIASEC supaya anda terus nampak kursus yang paling serasi dengan personaliti diri.',
    },
    {
        tag: 'MASALAH 2',
        Icon: IconTrueIdentity,
        title: 'Memilih bidang ikut kawan atau sekadar agak-agak',
        solutionLabel: 'Penyelesaian UniWise:',
        solution:
            'Ujian psikometrik rasmi IMKS 2013 (170 item) mengenal pasti Kod Tiga-Mata Holland anda berdasarkan minat sebenar terhadap aktiviti dan bidang kerjaya.',
    },
    {
        tag: 'MASALAH 3',
        Icon: IconVerifiedCheck,
        title: 'Risau tersalah mohon kursus yang tidak menepati syarat',
        solutionLabel: 'Penyelesaian UniWise:',
        solution:
            'Pengiraan merit SPM automatik dan semakan gred minimum membantu menapis program secara telus agar setiap pilihan UPU lebih realistik dan terancang.',
    },
];

const CORE_PILLARS = [
    {
        image: '/images/about/pillar-spm-merit.jpg',
        imageAlt: 'Pelajar menyemak perancangan subjek dan pencapaian akademik SPM',
        Icon: IconMeritScale,
        badge: 'MERIT SPM',
        title: 'Enjin Merit & Kelayakan SPM',
        description:
            'Mengira mata gred daripada 8 subjek terbaik SPM secara automatik serta menyemak syarat khas subjek bagi setiap program pengajian yang disasarkan.',
    },
    {
        image: '/images/about/pillar-imks-assessment.jpg',
        imageAlt: 'Pelajar meneroka profil minat kerjaya menggunakan komputer riba',
        Icon: IconHollandCompass,
        badge: 'IMKS 2013',
        title: 'Instrumen Psikometrik IMKS 2013',
        description:
            'Merangkumi Bahagian A (85 item aktiviti pekerjaan) dan Bahagian B (85 item nama pekerjaan) merentasi 17 kluster kerjaya rasmi di Malaysia.',
    },
    {
        image: '/images/about/pillar-upu-strategy.jpg',
        imageAlt: 'Graduan universiti meraikan kejayaan hasil pemilihan laluan pengajian yang tepat',
        Icon: IconUpuPathway,
        badge: 'STRATEGI UPU',
        title: 'Simulasi & Perbandingan Strategik',
        description:
            'Bandingkan sehingga 3 program sebelah-menyebelah, uji simulasi merit What-If secara masa nyata, dan susun keutamaan sehingga 12 pilihan UPU.',
    },
];

const INSTITUTIONS = [
    { code: 'UM', file: 'um.png', name: 'Universiti Malaya' },
    { code: 'UKM', file: 'ukm.png', name: 'Universiti Kebangsaan Malaysia' },
    { code: 'UPM', file: 'upm.png', name: 'Universiti Putra Malaysia' },
    { code: 'UiTM', file: 'uitm.png', name: 'Universiti Teknologi MARA' },
    { code: 'UPSI', file: 'upsi.png', name: 'Universiti Pendidikan Sultan Idris' },
    { code: 'UIAM', file: 'uiam.png', name: 'Universiti Islam Antarabangsa Malaysia' },
    { code: 'UUM', file: 'uum.png', name: 'Universiti Utara Malaysia' },
    { code: 'UNIMAS', file: 'unimas.png', name: 'Universiti Malaysia Sarawak' },
    { code: 'UMS', file: 'ums.png', name: 'Universiti Malaysia Sabah' },
    { code: 'UMT', file: 'umt.png', name: 'Universiti Malaysia Terengganu' },
    { code: 'UTHM', file: 'uthm.png', name: 'Universiti Tun Hussein Onn Malaysia' },
    { code: 'UTeM', file: 'utem.png', name: 'Universiti Teknikal Malaysia Melaka' },
    { code: 'UMPSA', file: 'umpsa.png', name: 'Universiti Malaysia Pahang Al-Sultan Abdullah' },
    { code: 'UniMAP', file: 'unimap.png', name: 'Universiti Malaysia Perlis' },
    { code: 'UniSZA', file: 'unisza.png', name: 'Universiti Sultan Zainal Abidin' },
    { code: 'UMK', file: 'umk.png', name: 'Universiti Malaysia Kelantan' },
    { code: 'UPNM', file: 'upnm.png', name: 'Universiti Pertahanan Nasional Malaysia' },
    { code: 'USIM', file: 'usim.png', name: 'Universiti Sains Islam Malaysia' },
    { code: 'Politeknik', file: 'politeknik.png', name: 'Politeknik Malaysia' },
    { code: 'Kolej Komuniti', file: 'kolejkomuniti.png', name: 'Kolej Komuniti' },
    { code: 'MARA', file: 'mara.png', name: 'Institusi Pendidikan MARA' },
];

export default function About() {
    return (
        <LandingLayout activePage="about" glideNav={false} footerTag="TENTANG KAMI · UNIWISE">
            <Head title="Tentang Kami — Kenapa UniWise Wujud" />

            <main className="ab-page">
                {/* 1. Hero — Pengenalan dengan Mozek Foto Editorial */}
                <header className="ab-hero">
                    <div className="ab-hero-grid-bg" aria-hidden="true" />
                    <div className="ab-container ab-hero-layout">
                        <div>
                            <h1 className="ab-hero-title">
                                Dibina supaya pelajar memilih{' '}
                                <span className="ab-text-lavender">dengan yakin,</span> bukan tekaan.
                            </h1>
                            <p className="ab-hero-lead">
                                <strong>UniWise</strong> ialah platform bimbingan hala tuju pendidikan tinggi
                                yang menggabungkan keputusan sebenar <strong>SPM</strong> dengan profil
                                psikometrik <strong>Holland RIASEC (IMKS 2013)</strong> — membantu lepasan SPM
                                memahami kekuatan diri sebelum memilih program di IPTA dan TVET.
                            </p>
                            <div className="ab-hero-actions">
                                <Link href="/register" className="ab-btn-primary">
                                    <span>Mula Penilaian Percuma</span>
                                    <ArrowRight size={18} aria-hidden="true" />
                                </Link>
                                <Link href="/directory" className="ab-btn-ghost">
                                    <span>Lihat Direktori 243 Program</span>
                                    <ArrowUpRight size={18} aria-hidden="true" />
                                </Link>
                            </div>

                            <div className="ab-hero-metrics" aria-label="Ringkasan statistik UniWise">
                                <div className="ab-hero-metric">
                                    <strong>243</strong>
                                    <span>Program Unik</span>
                                </div>
                                <div className="ab-hero-metric">
                                    <strong>170</strong>
                                    <span>Item IMKS</span>
                                </div>
                                <div className="ab-hero-metric">
                                    <strong>21</strong>
                                    <span>IPTA &amp; TVET</span>
                                </div>
                                <div className="ab-hero-metric">
                                    <strong>6</strong>
                                    <span>Dimensi RIASEC</span>
                                </div>
                            </div>
                        </div>

                        <aside className="ab-hero-mosaic" aria-label="Suasana pelajar dan padanan UniWise">
                            <div className="ab-mosaic-main">
                                <img
                                    src="/images/about/hero-students-discussion.jpg"
                                    alt="Pelajar berbincang bersama rakan mengenai pilihan kursus universiti"
                                    width="700"
                                    height="460"
                                    fetchPriority="high"
                                />
                                <div className="ab-mosaic-scrim" aria-hidden="true" />
                                <span className="ab-mosaic-badge">Bimbingan Hala Tuju Lepasan SPM</span>
                            </div>

                            <div className="ab-mosaic-sub">
                                <img
                                    src="/images/about/hero-campus-life.jpg"
                                    alt="Suasana kampus institusi pengajian tinggi"
                                    width="420"
                                    height="280"
                                />
                                <div className="ab-mosaic-scrim" aria-hidden="true" />
                                <span className="ab-mosaic-badge is-sm">21 IPTA &amp; TVET</span>
                            </div>

                            <div className="ab-mosaic-engine">
                                <div className="ab-avatar-stack">
                                    <img
                                        src="/images/riasec/i-investigatif-char.jpg"
                                        alt="Karakter personaliti Investigatif"
                                        className="ab-avatar-item"
                                        width="42"
                                        height="42"
                                    />
                                    <img
                                        src="/images/riasec/a-artistik-char.jpg"
                                        alt="Karakter personaliti Artistik"
                                        className="ab-avatar-item"
                                        width="42"
                                        height="42"
                                    />
                                    <img
                                        src="/images/riasec/c-konvensional-char.jpg"
                                        alt="Karakter personaliti Konvensional"
                                        className="ab-avatar-item"
                                        width="42"
                                        height="42"
                                    />
                                </div>
                                <p>
                                    <strong>Merit SPM + Kod 3-Huruf Holland</strong>
                                    <span>Padanan kursus paling serasi untuk diri anda</span>
                                </p>
                            </div>
                        </aside>
                    </div>
                </header>

                {/* 2. Kenapa UniWise Wujud? */}
                <section className="ab-origin-section" aria-labelledby="ab-origin-heading">
                    <div className="ab-container ab-origin-grid">
                        <div className="ab-origin-copy">
                            <h2 id="ab-origin-heading" className="ab-section-title">
                                Kenapa <span className="ab-accent-text">UniWise</span> wujud?
                            </h2>
                            <p>
                                Setiap tahun apabila permohonan UPU dibuka, ratusan ribu lepasan SPM berdepan
                                dilema yang sama: terlalu banyak pilihan program Asasi, Diploma, dan Sijil,
                                tetapi tiada satu ruang ringkas yang benar-benar menunjukkan bidang mana paling
                                sesuai dengan minat serta kelayakan diri sendiri.
                            </p>
                            <p>
                                Akibatnya, ramai yang akhirnya memilih kursus kerana mengikut kawan, trend
                                semasa, atau sekadar mengisi ruang kosong. UniWise dibangunkan untuk menukar
                                kekeliruan itu kepada keputusan yang jelas, tersusun, dan berasaskan data.
                            </p>

                            <div className="ab-origin-photo-frame">
                                <img
                                    src="/images/about/origin-counseling-laptop.jpg"
                                    alt="Sesi bimbingan dan semakan hala tuju akademik menggunakan komputer riba"
                                    width="640"
                                    height="400"
                                    loading="lazy"
                                />
                                <blockquote className="ab-origin-quote-overlay">
                                    <p>
                                        “Pemilihan kursus bukan sekadar mencari tempat di universiti, tetapi
                                        mencari bidang yang selari dengan siapa diri anda.”
                                    </p>
                                </blockquote>
                            </div>
                        </div>

                        <div className="ab-contrast-list">
                            {DILEMMA_COMPARISONS.map((item) => {
                                const CustomIcon = item.Icon;
                                return (
                                    <article key={item.tag} className="ab-contrast-card">
                                        <div className="ab-contrast-head">
                                            <div className="ab-contrast-emblem">
                                                <CustomIcon />
                                            </div>
                                            <div>
                                                <h3 className="ab-contrast-title">{item.title}</h3>
                                            </div>
                                        </div>
                                        <p className="ab-contrast-solution">
                                            <CheckCircle2 size={18} aria-hidden="true" />
                                            <span>
                                                <strong>{item.solutionLabel}</strong> {item.solution}
                                            </span>
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* 3. Tiga Teras di Sebalik Setiap Cadangan */}
                <section className="ab-pillars-section" aria-labelledby="ab-pillars-heading">
                    <div className="ab-container">
                        <div className="ab-section-head-center">
                            <h2 id="ab-pillars-heading" className="ab-section-title">
                                Tiga teras di sebalik{' '}
                                <span className="ab-accent-text">setiap cadangan.</span>
                            </h2>
                            <p className="ab-section-sub">
                                Setiap syor program dijana secara telus dengan menggabungkan prinsip
                                psikometrik kerjaya, kiraan merit rasmi, dan alat perancangan pilihan UPU.
                            </p>
                        </div>

                        <div className="ab-pillars-grid">
                            {CORE_PILLARS.map((pillar) => {
                                const CustomIcon = pillar.Icon;
                                return (
                                    <article key={pillar.title} className="ab-pillar-card">
                                        <div className="ab-pillar-media">
                                            <img
                                                src={pillar.image}
                                                alt={pillar.imageAlt}
                                                width="480"
                                                height="270"
                                                loading="lazy"
                                            />
                                            <span className="ab-pillar-media-badge">{pillar.badge}</span>
                                        </div>
                                        <div className="ab-pillar-top">
                                            <div className="ab-pillar-emblem">
                                                <CustomIcon />
                                            </div>
                                        </div>
                                        <h3>{pillar.title}</h3>
                                        <p>{pillar.description}</p>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* 4. Asas Akademik & 21 Institusi Awam */}
                <section className="ab-ecosystem-section" aria-labelledby="ab-academic-heading">
                    <div className="ab-container">
                        <div className="ab-academic-card">
                            <div className="ab-academic-visual is-logo">
                                <img
                                    src="/images/uniwise-logo.png"
                                    alt="Logo rasmi UniWise — Choose Wise. Shape Your Future."
                                    className="ab-academic-logo"
                                    loading="lazy"
                                />
                            </div>

                            <div className="ab-academic-body">
                                <h2 id="ab-academic-heading">
                                    Dibangunkan berteraskan penyelidikan akademik
                                </h2>
                                <p>
                                    UniWise lahir sebagai inisiatif sistem bimbingan hala tuju pendidikan tinggi
                                    di <strong>Fakulti Seni, Komputeran dan Industri Kreatif (FSKIK), Universiti
                                    Pendidikan Sultan Idris (UPSI)</strong>. Ia menyatukan teori pemilihan
                                    kerjaya <strong>Dr. John L. Holland</strong> dan instrumen{' '}
                                    <strong>Inventori Minat Kerjaya Sidek (IMKS 2013)</strong> supaya mudah
                                    digunakan oleh pelajar, ibu bapa, dan guru kaunseling sekolah.
                                </p>
                                <div className="ab-cred-chips">
                                    <span className="ab-cred-chip">
                                        <BookOpen size={14} aria-hidden="true" />
                                        <span>Teori Kerjaya Holland</span>
                                    </span>
                                    <span className="ab-cred-chip">
                                        <Compass size={14} aria-hidden="true" />
                                        <span>Instrumen IMKS 2013</span>
                                    </span>
                                    <span className="ab-cred-chip">
                                        <ShieldCheck size={14} aria-hidden="true" />
                                        <span>Percuma untuk Pelajar SPM</span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="ab-crest-wall-head">
                            <h3>Merentasi 21 Institusi Awam &amp; TVET</h3>
                            <p>
                                Data 243 program unik merangkumi universiti awam, politeknik, kolej komuniti,
                                serta institusi pendidikan MARA.
                            </p>
                        </div>

                        <div className="ab-crest-wall">
                            {INSTITUTIONS.map((inst) => (
                                <div key={inst.code} className="ab-crest-tile" title={inst.name}>
                                    <img
                                        src={`/images/institutions/${inst.file}`}
                                        alt={`Jata ${inst.name}`}
                                        width="46"
                                        height="46"
                                        loading="lazy"
                                    />
                                    <span>{inst.code}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 5. CTA Akhir */}
                <section className="ab-cta-section" aria-labelledby="ab-cta-heading">
                    <div className="ab-container">
                        <div className="ab-cta-card">
                            <div>
                                <h2 id="ab-cta-heading">
                                    Sedia mengenali potensi &amp; laluan IPTA anda?
                                </h2>
                                <p>
                                    Kenali dahulu 6 dimensi personaliti RIASEC anda atau terus daftar akaun
                                    percuma untuk mengisi keputusan SPM dan menerima cadangan kursus yang
                                    sepadan.
                                </p>
                            </div>
                            <div className="ab-cta-actions">
                                <Link href="/register" className="ab-btn-amber">
                                    <span>Daftar &amp; Mula Penilaian</span>
                                    <ArrowRight size={18} aria-hidden="true" />
                                </Link>
                                <Link href="/kenali-riasec" className="ab-btn-dark-ghost">
                                    <span>Kenali 6 Dimensi RIASEC</span>
                                    <ArrowUpRight size={18} aria-hidden="true" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </LandingLayout>
    );
}
