import React, { useState, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import LandingLayout from '@/Components/LandingLayout';
import KineticStatsStrip from '@/Components/Riasec/KineticStatsStrip';
import RiasecCharacterShowcase from '@/Components/RiasecCharacterShowcase';
import HollandCodeExplainer from '@/Components/Riasec/HollandCodeExplainer';
import { RIASEC_EDITORIAL_DIMENSIONS } from '@/Data/riasecEditorialData';
import '../../css/riasec-editorial.css';
import '../../css/riasec-home-theme.css';

export default function KenaliRiasec() {
    const [selectedIdx, setSelectedIdx] = useState(1); // Lalai: I (Investigatif)
    const explorerRef = useRef(null);

    const scrollToWheel = () => {
        explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const active = RIASEC_EDITORIAL_DIMENSIONS[selectedIdx];

    return (
        <LandingLayout
            activePage="riasec"
            glideNav={false}
            footerTag="KENALI RIASEC · IMKS 2013 · UNIWISE"
        >
            <Head title="Kenali RIASEC & IMKS 2013 — UniWise" />

            <main className="rx-page">
                {/* Pengumuman pembaca skrin apabila dimensi RIASEC ditukar */}
                <div className="rx-sr-only" aria-live="polite" aria-atomic="true">
                    Dimensi aktif: {active.code} {active.label} — {active.manifesto}
                </div>

                {/* 1. HERO EDITORIAL */}
                <header className="rx-hero">
                    <div className="rx-hero-grid-bg" aria-hidden="true" />

                    <div className="rx-container">
                        <div className="rx-hero-layout">
                            {/* Kiri: Tipografi Gergasi & Butang Tindakan */}
                            <div>
                                <h1 className="rx-hero-headline">
                                    <span className="rx-hero-line">
                                        KENALI <span className="rx-word-outline">DIRI ANDA.</span>
                                    </span>
                                    <span className="rx-hero-line">
                                        <span className="rx-word-pop">CORAK</span>{' '}
                                        <span className="rx-word-future">MASA DEPAN.</span>
                                    </span>
                                </h1>

                                <p className="rx-hero-sub">
                                    Teori Pemilihan Kerjaya Dr. John L. Holland membahagikan personaliti manusia kepada
                                    enam dimensi utama — <strong>R, I, A, S, E, dan C</strong>. Melalui instrumen rasmi{' '}
                                    <strong>Inventori Minat Kerjaya Sidek (IMKS 2013)</strong>, UniWise mengenal pasti
                                    Kod 3-Huruf anda untuk memadankan kursus IPTA yang paling serasi.
                                </p>

                                <div className="rx-hero-actions">
                                    <button
                                        type="button"
                                        className="rx-cta-primary"
                                        onClick={scrollToWheel}
                                    >
                                        <span>TEROKAI PERSONALITI ANDA</span>
                                        <ArrowDownRight size={20} aria-hidden="true" />
                                    </button>

                                    <Link href="/directory" className="rx-cta-secondary">
                                        <span>LIHAT KURSUS IPTA</span>
                                        <ArrowUpRight size={20} aria-hidden="true" />
                                    </Link>
                                </div>
                            </div>

                            {/* Kanan: Karya Editorial 3D Enam Personaliti RIASEC */}
                            <div className="rx-hero-visual-col">
                                <figure className="rx-hero-art-frame" style={{ margin: 0 }}>
                                    <img
                                        src="/images/riasec-hero-editorial.jpg"
                                        alt="Ilustrasi editorial 3D enam dimensi personaliti RIASEC — Realistik, Investigatif, Artistik, Sosial, Keusahawanan dan Konvensional"
                                        className="rx-hero-art-img"
                                        width="1024"
                                        height="768"
                                        fetchPriority="high"
                                    />
                                    <figcaption className="rx-hero-art-caption">
                                        <span>00 / SPEKTRUM PERSONALITI RIASEC</span>
                                        <span className="rx-hero-art-dots" aria-hidden="true">
                                            {RIASEC_EDITORIAL_DIMENSIONS.map((d) => (
                                                <span key={d.code} style={{ background: d.accent }} />
                                            ))}
                                        </span>
                                    </figcaption>
                                </figure>
                            </div>
                        </div>
                    </div>

                </header>

                {/* 2. JALUR STATISTIK IMKS 2013 BERANIMASI (170 · 85 + 85 · 17 · 3-Huruf) */}
                <KineticStatsStrip />

                {/* 3. TARIKAN UTAMA: KARAKTER KARTUN 3D RIASEC (VERSI 2) */}
                <RiasecCharacterShowcase
                    selectedIdx={selectedIdx}
                    onSelectIdx={setSelectedIdx}
                    showcaseRef={explorerRef}
                />

                {/* 4. BAGAIMANA KOD 3-HURUF ANDA DITENTUKAN? + SIMULATOR */}
                <HollandCodeExplainer />

                {/* 5. SERUAN TINDAKAN AKHIR */}
                <section className="rx-final-cta" aria-labelledby="rx-final-cta-heading">
                    <div className="rx-container">
                        <div className="rx-final-cta-inner">
                            <div>
                                <span className="rx-final-kicker">LANGKAH SETERUSNYA · PERCUMA</span>
                                <h2 id="rx-final-cta-heading" className="rx-final-title">
                                    SEDIA MENGETAHUI KOD 3-HURUF HOLLAND ANDA?
                                </h2>
                                <p className="rx-final-desc">
                                    Daftar masuk akaun percuma untuk mengisi gred SPM, menjawab 170 item IMKS 2013,
                                    dan melihat senarai kursus IPTA yang sepadan dengan merit serta minat anda.
                                </p>
                            </div>

                            <div className="rx-final-actions">
                                <Link href="/register" className="rx-final-btn-primary">
                                    <span>MULA UJIAN SEKARANG</span>
                                    <ArrowUpRight size={20} aria-hidden="true" />
                                </Link>
                                <Link href="/directory" className="rx-final-btn-secondary">
                                    <span>TEROKAI DIREKTORI IPTA</span>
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
