import React from 'react';
import { Head, Link } from '@inertiajs/react';
import LandingLayout from '@/Components/LandingLayout';

export default function About() {
    return (
        <LandingLayout activePage="about" glideNav={false} footerTag="ABOUT ME · UNIWISE">
            <Head title="Tentang UniWise — About Me" />

            {/* 1. Canva-Style Centered Hero + Bento Photo Collage */}
            <header className="uw-canva-hero">
                <div className="uw-container">
                    <span className="uw-eyebrow">00 / Mengenai Kami</span>
                    <h1 className="uw-display-title">
                        Tentang <span className="uw-accent-gradient">UniWise</span>
                    </h1>
                    <p className="uw-canva-hero-sub">
                        UniWise ialah platform bimbingan kerjaya dan pemilihan kursus IPTA yang menggabungkan
                        keputusan SPM sebenar dengan ujian psikometrik Holland RIASEC (IMKS 2013) supaya setiap
                        pelajar dapat membuat keputusan berasaskan data, bukan tekaan.
                    </p>

                    <div className="uw-bento-collage">
                        <div className="uw-bento-tile tall">
                            <img
                                src="https://images.unsplash.com/photo-1543269865-cbf427effbad?fm=jpg&q=60&w=1400&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                                alt="Pelajar berbincang tentang pilihan kursus universiti"
                            />
                            <span className="uw-bento-badge">BIMBINGAN HALATUJU SPM</span>
                        </div>

                        <div className="uw-bento-tile uw-bento-stat-tile">
                            <strong>256+</strong>
                            <span>
                                Program Asasi, Diploma &amp; Sijil IPTA dipetakan mengikut minat RIASEC.
                            </span>
                        </div>

                        <div className="uw-bento-tile">
                            <img
                                src="https://images.unsplash.com/photo-1576495199011-eb94736d05d6?fm=jpg&q=60&w=1200&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                                alt="Suasana kampus universiti"
                            />
                            <span className="uw-bento-badge">21 IPTA &amp; POLITEKNIK</span>
                        </div>

                        <div className="uw-bento-tile">
                            <img
                                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?fm=jpg&q=60&w=1200&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                                alt="Pelajar menyemak syarat kemasukan menggunakan laptop"
                            />
                        </div>

                        <div className="uw-bento-tile uw-bento-quote-tile">
                            <p>“Setiap pelajar layak memilih bidang yang selari dengan minat dan potensi diri.”</p>
                            <small>IMKS 2013 · HOLLAND RIASEC</small>
                        </div>
                    </div>
                </div>
            </header>

            {/* 2. Big Impact Numbers Strip */}
            <section className="uw-impact-strip">
                <div className="uw-container uw-impact-grid">
                    <div className="uw-impact-item">
                        <strong>256+</strong>
                        <span>Program IPTA Dipetakan</span>
                    </div>
                    <div className="uw-impact-item">
                        <strong>170</strong>
                        <span>Item Psikometrik IMKS 2013</span>
                    </div>
                    <div className="uw-impact-item">
                        <strong>21</strong>
                        <span>Universiti Awam &amp; Politeknik</span>
                    </div>
                    <div className="uw-impact-item">
                        <strong>6</strong>
                        <span>Dimensi Holland RIASEC</span>
                    </div>
                </div>
            </section>

            {/* 3. Pelan Dua Langkah UniWise */}
            <section className="uw-section">
                <div className="uw-container">
                    <div className="uw-section-head-center">
                        <span className="uw-eyebrow">01 / Pelan Kami</span>
                        <h2 className="uw-display-title uw-section-title">
                            Misi kami dalam <span className="uw-accent-gradient">dua langkah</span> mudah.
                        </h2>
                    </div>

                    <div className="uw-two-step-grid">
                        <div className="uw-step-plan-card">
                            <span className="uw-step-pill">Langkah Pertama</span>
                            <h3>Mudahkan padanan kursus berasaskan merit &amp; minat.</h3>
                            <p>
                                Menyediakan alat semakan kelayakan UPU dan penilaian psikometrik RIASEC yang pantas,
                                telus, dan percuma untuk semua lepasan SPM di Malaysia.
                            </p>
                        </div>

                        <div className="uw-step-plan-card step-two">
                            <span className="uw-step-pill">Langkah Kedua</span>
                            <h3>Bina generasi pelajar yang yakin dengan hala tuju mereka.</h3>
                            <p>
                                Mengurangkan kesilapan pemilihan bidang pengajian supaya lebih ramai pelajar melangkah
                                ke universiti dengan arah kerjaya yang jelas.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Kisah Kami (Editorial Split) */}
            <section className="uw-section uw-section-soft">
                <div className="uw-container uw-story-split">
                    <div className="uw-story-copy">
                        <span className="uw-eyebrow">02 / Kisah Kami</span>
                        <h2 className="uw-display-title uw-section-title" style={{ marginBottom: '18px' }}>
                            Kenapa <span className="uw-accent-gradient">UniWise</span> bermula?
                        </h2>
                        <p>
                            Setiap tahun, ratusan ribu lepasan SPM berdepan dilema yang sama apabila borang UPU
                            dibuka — ratusan pilihan program Asasi, Diploma dan Sijil, tetapi sukar untuk tahu kursus
                            mana yang benar-benar sesuai dengan minat dan kelayakan sendiri.
                        </p>
                        <p>
                            Ramai yang akhirnya memilih bidang kerana mengikut kawan atau sekadar mengisi kekosongan.
                            UniWise dibangunkan untuk menggabungkan kiraan merit rasmi dan ujian personaliti dalam
                            satu ruang yang ringkas dan tersusun.
                        </p>
                    </div>

                    <div className="uw-story-visual">
                        <img
                            src="https://images.unsplash.com/photo-1564981797816-1043664bf78d?fm=jpg&q=60&w=1400&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                            alt="Perpustakaan universiti moden"
                        />
                    </div>
                </div>
            </section>

            {/* 5. Nilai Teras */}
            <section className="uw-section">
                <div className="uw-container">
                    <div className="uw-section-head-center">
                        <span className="uw-eyebrow">03 / Nilai Teras</span>
                        <h2 className="uw-display-title uw-section-title">
                            Prinsip di sebalik <span className="uw-accent-gradient">setiap padanan.</span>
                        </h2>
                    </div>

                    <div className="uw-values-grid">
                        <div className="uw-value-card">
                            <div className="uw-value-icon">01</div>
                            <h3>Berasaskan Sains &amp; Data</h3>
                            <p>
                                Menggunakan instrumen Inventori Minat Kerjaya (IMKS 2013) dengan 170 item serta
                                formula pengiraan merit UPU rasmi.
                            </p>
                        </div>

                        <div className="uw-value-card">
                            <div className="uw-value-icon">02</div>
                            <h3>Telus &amp; Mudah Difahami</h3>
                            <p>
                                Syarat khas subjek, tempoh pengajian, dan prospek laluan disampaikan dalam bahasa
                                yang terus terang tanpa jargon rumit.
                            </p>
                        </div>

                        <div className="uw-value-card">
                            <div className="uw-value-icon">03</div>
                            <h3>Berfokuskan Pelajar</h3>
                            <p>
                                Kami membantu anda faham kekuatan diri sendiri supaya pilihan yang dibuat kekal
                                relevan untuk kerjaya jangka panjang.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Hubungi & CTA */}
            <section className="uw-section" style={{ paddingTop: 0 }}>
                <div className="uw-container">
                    <div className="uw-contact-cta">
                        <div>
                            <h2>Ada soalan atau cadangan kerjasama?</h2>
                            <p>
                                Terbuka untuk pertanyaan pelajar, ibu bapa, mahupun guru kaunseling sekolah yang ingin
                                menggunakan UniWise bersama pelajar.
                            </p>
                        </div>
                        <div className="uw-contact-actions">
                            <a href="mailto:hello@uniwise.my" className="uw-btn uw-btn-outline uw-btn-lg">
                                hello@uniwise.my
                            </a>
                            <Link href="/" className="uw-btn uw-btn-purple uw-btn-lg">
                                Kembali ke Utama →
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
}
