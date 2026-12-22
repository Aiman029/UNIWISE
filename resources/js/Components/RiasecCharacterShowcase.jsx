import React, { useEffect, useRef } from 'react';
import '../../css/kenali-riasec-showcase.css';

export const SHOWCASE_DIMENSIONS = [
    {
        code: 'R',
        name: 'Realistik',
        displayWord: 'REALISTIK',
        subtitle: 'Pelaksana Praktikal & Pembina Fizikal',
        focus: 'Teknikal · Mesin · Lapangan',
        hollandSample: 'KOD: R-I-C',
        sliceStart: '#f59e0b',
        sliceEnd: '#d97706',
        description:
            'Individu Realistik gemar bekerja secara praktikal dengan tangan, mesin, peralatan teknikal, alam semula jadi, dan menyelesaikan masalah konkrit di lapangan.',
        palette: {
            bg: '#7C2D12',
            bgDeep: '#431407',
            glow: '#EA580C',
            accent: '#FDBA74',
            swatch: '#EA580C',
            cardBg: 'rgba(67, 20, 7, 0.45)',
            cardBorder: 'rgba(253, 186, 116, 0.25)',
        },
        characterImage: '/images/riasec/r-realistik-char.jpg',
        characterAlt: 'Karakter 3D kartun personaliti Realistik memegang angkup dan pelan biru',
        traits: [
            'Praktikal & Berkemahiran Tangan',
            'Fokus kepada Hasil Nyata',
            'Cekap Mengendali Mesin & Alat',
            'Lasak & Berdikari di Lapangan',
        ],
        careers: [
            'Jurutera Mekanikal / Awam',
            'Arkitek Landskap',
            'Juruteknik Automasi & Robotik',
            'Pegawai Pertanian / Perhutanan',
        ],
        iptaCourses: [
            'Sarjana Muda Kejuruteraan Mekanikal (UTM / UMP)',
            'Sarjana Muda Kejuruteraan Awam (UTHM / UiTM)',
            'Sarjana Muda Sains Pertanian (UPM)',
            'Diploma Teknologi Kejuruteraan Mekatronik (UniMAP)',
        ],
    },
    {
        code: 'I',
        name: 'Investigatif',
        displayWord: 'INVESTIGATIF',
        subtitle: 'Pemikir Analitikal & Peneroka Ilmu',
        focus: 'Sains · Data · Kod',
        hollandSample: 'KOD: I-R-A',
        sliceStart: '#8b5cf6',
        sliceEnd: '#6d28d9',
        description:
            'Individu Investigatif cenderung meneroka fenomena sains, menganalisis data kompleks, menulis kod perisian, dan menyelesaikan masalah berasaskan bukti.',
        palette: {
            bg: '#1B3A8A',
            bgDeep: '#0B1842',
            glow: '#2D5AC4',
            accent: '#93C5FD',
            swatch: '#2563EB',
            cardBg: 'rgba(11, 24, 66, 0.44)',
            cardBorder: 'rgba(147, 197, 253, 0.24)',
        },
        characterImage: '/images/riasec/i-investigatif-char.jpg',
        characterAlt: 'Karakter 3D kartun personaliti Investigatif memegang mikroskop dan kelalang sains',
        traits: [
            'Analitikal & Berfikiran Logik',
            'Sifat Ingin Tahu yang Tinggi',
            'Berorientasikan Data & Bukti',
            'Teliti & Suka Menyelesaikan Teka-teki',
        ],
        careers: [
            'Saintis Data & AI',
            'Jurutera Perisian / Sistem',
            'Penyelidik Bioteknologi',
            'Penganalisis Keselamatan Siber',
        ],
        iptaCourses: [
            'Sarjana Muda Sains Komputer (UM / UTM)',
            'Sarjana Muda Sains Data & Analitik (UKM / USM)',
            'Sarjana Muda Bioteknologi (UPM)',
            'Asasi Sains Fizikal / Hayat (UM / UIAM)',
        ],
    },
    {
        code: 'A',
        name: 'Artistik',
        displayWord: 'ARTISTIK',
        subtitle: 'Pencipta Kreatif & Pengkarya Visual',
        focus: 'Visual · Reka Bentuk · Ekspresi',
        hollandSample: 'KOD: A-I-S',
        sliceStart: '#ec4899',
        sliceEnd: '#be185d',
        description:
            'Individu Artistik menghargai keaslian ekspresi diri, reka bentuk visual, penceritaan kreatif, muzik, dan mencipta idea baharu tanpa terikat struktur kaku.',
        palette: {
            bg: '#9E385A',
            bgDeep: '#5C1630',
            glow: '#D96B8C',
            accent: '#FBCFE8',
            swatch: '#DB2777',
            cardBg: 'rgba(74, 15, 38, 0.42)',
            cardBorder: 'rgba(251, 207, 232, 0.25)',
        },
        characterImage: '/images/riasec/a-artistik-char.jpg',
        characterAlt: 'Karakter 3D kartun personaliti Artistik memegang stilus digital dan palet kaca',
        traits: [
            'Imaginatif & Asli',
            'Peka terhadap Estetika & Warna',
            'Ekspresif dalam Komunikasi Visual',
            'Fleksibel & Terbuka kepada Eksperimen',
        ],
        careers: [
            'Pereka UI/UX & Produk Digital',
            'Pengarah Seni & Penjenamaan',
            'Arkitek Dalaman',
            'Pembikin Filem / Animator 3D',
        ],
        iptaCourses: [
            'Sarjana Muda Seni Reka Grafik & Media Digital (UiTM)',
            'Sarjana Muda Seni Bina (UTM / UIAM)',
            'Sarjana Muda Multimedia Kreatif (MMU / UUM)',
            'Sarjana Muda Reka Bentuk Perindustrian (UPM / USM)',
        ],
    },
    {
        code: 'S',
        name: 'Sosial',
        displayWord: 'SOSIAL',
        subtitle: 'Pembimbing Empati & Penggerak Komuniti',
        focus: 'Manusia · Pendidikan · Empati',
        hollandSample: 'KOD: S-A-E',
        sliceStart: '#14b8a6',
        sliceEnd: '#0f766e',
        description:
            'Individu Sosial terdorong untuk membantu, mendidik, membimbing, dan memperkasakan manusia melalui komunikasi yang empatik serta kerjasama berpasukan.',
        palette: {
            bg: '#065F46',
            bgDeep: '#022C22',
            glow: '#10B981',
            accent: '#A7F3D0',
            swatch: '#059669',
            cardBg: 'rgba(2, 44, 34, 0.48)',
            cardBorder: 'rgba(167, 243, 208, 0.25)',
        },
        characterImage: '/images/riasec/s-sosial-char.jpg',
        characterAlt: 'Karakter 3D kartun personaliti Sosial memegang buku nota bimbingan dan pen',
        traits: [
            'Empati & Mudah Mendekati Orang',
            'Komunikasi Interpersonal yang Kuat',
            'Suka Mendidik & Membimbing',
            'Prihatin terhadap Kesejahteraan Komuniti',
        ],
        careers: [
            'Kaunselor & Ahli Psikologi',
            'Pensyarah / Pendidik',
            'Pegawai Perubatan / Terapi',
            'Pakar Pembangunan Sumber Manusia',
        ],
        iptaCourses: [
            'Sarjana Muda Psikologi & Kaunseling (UKM / UPSI)',
            'Sarjana Muda Pendidikan TESL (UIAM / UM)',
            'Sarjana Muda Perubatan & Pembedahan (UM / USM)',
            'Sarjana Muda Kerja Sosial (USM / UMS)',
        ],
    },
    {
        code: 'E',
        name: 'Enterprising',
        displayWord: 'ENTERPRISING',
        subtitle: 'Pemimpin Strategik & Penggerak Usaha',
        focus: 'Kepimpinan · Strategi · Bisnes',
        hollandSample: 'KOD: E-S-C',
        sliceStart: '#f97316',
        sliceEnd: '#c2410c',
        description:
            'Individu Enterprising bersemangat memimpin pasukan, meyakinkan pihak berkepentingan, merangka strategi perniagaan, dan berani mengambil inisiatif berimpak tinggi.',
        palette: {
            bg: '#7F1D1D',
            bgDeep: '#450A0A',
            glow: '#F59E0B',
            accent: '#FDE68A',
            swatch: '#DC2626',
            cardBg: 'rgba(69, 10, 10, 0.48)',
            cardBorder: 'rgba(253, 230, 138, 0.26)',
        },
        characterImage: '/images/riasec/e-enterprising-char.jpg',
        characterAlt: 'Karakter 3D kartun personaliti Enterprising memegang buah catur raja emas',
        traits: [
            'Berkeyakinan & Berdaya Pujuk',
            'Berorientasikan Matlamat & Pencapaian',
            'Berani Mengambil Risiko Terhitung',
            'Cekap Memimpin & Berunding',
        ],
        careers: [
            'Pengasas Syarikat / Usahawan',
            'Pengurus Produk & Strategi',
            'Peguam Korporat',
            'Perunding Pengurusan & Pemasaran',
        ],
        iptaCourses: [
            'Sarjana Muda Pentadbiran Perniagaan (UM / UUM)',
            'Sarjana Muda Undang-Undang (UIAM / UKM)',
            'Sarjana Muda Keusahawanan (UMK / UiTM)',
            'Sarjana Muda Ekonomi & Pengurusan (UKM / UPM)',
        ],
    },
    {
        code: 'C',
        name: 'Konvensional',
        displayWord: 'KONVENSIONAL',
        subtitle: 'Arkitek Sistem & Penjaga Ketepatan',
        focus: 'Sistem · Kewangan · Ketepatan',
        hollandSample: 'KOD: C-E-I',
        sliceStart: '#3b82f6',
        sliceEnd: '#1d4ed8',
        description:
            'Individu Konvensional cemerlang dalam menyusun maklumat secara sistematik, mengurus rekod kewangan, mematuhi piawaian kualiti, dan memastikan operasi berjalan tepat.',
        palette: {
            bg: '#115E59',
            bgDeep: '#042F2E',
            glow: '#14B8A6',
            accent: '#99F6E4',
            swatch: '#0D9488',
            cardBg: 'rgba(4, 47, 46, 0.48)',
            cardBorder: 'rgba(153, 246, 228, 0.25)',
        },
        characterImage: '/images/riasec/c-konvensional-char.jpg',
        characterAlt: 'Karakter 3D kartun personaliti Konvensional memegang kalkulator dan buku rekod',
        traits: [
            'Sistematik & Sangat Teratur',
            'Teliti terhadap Angka & Perincian',
            'Konsisten & Boleh Dipercayai',
            'Cekap Mengurus Aliran Kerja & Data',
        ],
        careers: [
            'Akauntan Bertauliah / Juruaudit',
            'Aktuari & Penganalisis Risiko',
            'Penganalisis Kewangan Korporat',
            'Pentadbir Pangkalan Data',
        ],
        iptaCourses: [
            'Sarjana Muda Perakaunan (UIAM / UUM / UiTM)',
            'Sarjana Muda Sains Aktuari (UKM / UM / UiTM)',
            'Sarjana Muda Kewangan & Perbankan Islam (UUM)',
            'Sarjana Muda Statistik Gunaan (USM / UPM)',
        ],
    },
];

export default function RiasecCharacterShowcase({ selectedIdx, onSelectIdx, showcaseRef }) {
    const heroFrameRef = useRef(null);
    const wrapperRef = useRef(null);
    const localStageRef = useRef(null);
    const programmaticUntilRef = useRef(0);

    const active = SHOWCASE_DIMENSIONS[selectedIdx] || SHOWCASE_DIMENSIONS[1];

    const jumpToDimension = (targetIdx) => {
        const clampedIdx =
            ((targetIdx % SHOWCASE_DIMENSIONS.length) + SHOWCASE_DIMENSIONS.length) %
            SHOWCASE_DIMENSIONS.length;
        onSelectIdx(clampedIdx);

        if (window.innerWidth >= 1080 && wrapperRef.current) {
            const stickyTop = 0;
            const stageHeight = window.innerHeight - stickyTop;
            const scrollable = wrapperRef.current.offsetHeight - stageHeight;
            if (scrollable > 0) {
                const wrapperTop =
                    wrapperRef.current.getBoundingClientRect().top + window.scrollY;
                const sliceProgress = (clampedIdx + 0.5) / SHOWCASE_DIMENSIONS.length;
                const targetScrollY = wrapperTop - stickyTop + sliceProgress * scrollable;
                programmaticUntilRef.current = Date.now() + 600;
                window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
            }
        }
    };

    const stepDimension = (delta) => {
        jumpToDimension(selectedIdx + delta);
    };

    const setWrapperRef = (el) => {
        wrapperRef.current = el;
        if (typeof showcaseRef === 'function') showcaseRef(el);
        else if (showcaseRef) showcaseRef.current = el;
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                jumpToDimension(selectedIdx + 1);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                jumpToDimension(selectedIdx - 1);
            } else {
                const idx = SHOWCASE_DIMENSIONS.findIndex(
                    (d) => d.code.toLowerCase() === e.key.toLowerCase(),
                );
                if (idx !== -1) jumpToDimension(idx);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedIdx]);

    // Sticky Scrollytelling (konsisten dengan seksyen Terokai Laluan di halaman utama)
    useEffect(() => {
        const handleScroll = () => {
            if (window.innerWidth < 1080) return;
            if (Date.now() < programmaticUntilRef.current) return;

            const wrapper = wrapperRef.current;
            if (!wrapper) return;

            const stickyTop = 0;
            const stageHeight = window.innerHeight - stickyTop;
            const scrollable = wrapper.offsetHeight - stageHeight;
            if (scrollable <= 0) return;

            const rect = wrapper.getBoundingClientRect();
            const raw = (stickyTop - rect.top) / scrollable;
            const progress = Math.min(1, Math.max(0, raw));

            const idx = Math.min(
                SHOWCASE_DIMENSIONS.length - 1,
                Math.floor(progress * SHOWCASE_DIMENSIONS.length),
            );
            onSelectIdx((prev) => (prev === idx ? prev : idx));
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll);
        handleScroll();

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, [onSelectIdx]);

    // Touch swipe for mobile/tablet
    useEffect(() => {
        const stageEl = localStageRef.current;
        if (!stageEl) return;

        let touchStartX = 0;
        let touchStartY = 0;
        const handleTouchStart = (e) => {
            if (e.touches.length !== 1) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        };
        const handleTouchEnd = (e) => {
            if (e.changedTouches.length !== 1) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                stepDimension(dx < 0 ? 1 : -1);
            }
        };

        stageEl.addEventListener('touchstart', handleTouchStart, { passive: true });
        stageEl.addEventListener('touchend', handleTouchEnd, { passive: true });

        return () => {
            stageEl.removeEventListener('touchstart', handleTouchStart);
            stageEl.removeEventListener('touchend', handleTouchEnd);
        };
    }, [selectedIdx]);

    const handleMouseMove = (e) => {
        if (!heroFrameRef.current || window.innerWidth < 1080) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        heroFrameRef.current.style.transform = `rotateY(${nx * 7}deg) rotateX(${-ny * 5}deg)`;
    };

    const handleMouseLeave = () => {
        if (heroFrameRef.current) {
            heroFrameRef.current.style.transform = '';
        }
    };

    const stageStyle = {
        '--kr-bg': active.palette.bg,
        '--kr-bg-deep': active.palette.bgDeep,
        '--kr-glow': active.palette.glow,
        '--kr-accent': active.palette.accent,
        '--kr-card-bg': active.palette.cardBg,
        '--kr-card-border': active.palette.cardBorder,
    };

    return (
        <div ref={setWrapperRef} className="kr-scroll-wrapper">
            <section
                ref={localStageRef}
                className="kr-stage"
                data-dimension={active.code}
            style={stageStyle}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            aria-label="Eksplorasi Karakter Kartun RIASEC"
        >
            <div className="kr-ambient-glow" aria-hidden="true" />

            <div className="kr-bg-word-wrap" aria-hidden="true">
                <span className="kr-bg-word">{active.displayWord}</span>
            </div>

            <div className="kr-center-stage" aria-label="Visual karakter dimensi">
                <div ref={heroFrameRef} className="kr-hero-frame">
                    <div className="kr-hero-halo" aria-hidden="true" />
                    <img
                        key={active.code}
                        className="kr-hero-img"
                        src={active.characterImage}
                        alt={active.characterAlt}
                        decoding="async"
                    />
                </div>
            </div>

            <div className="kr-topbar">
                <div className="kr-topbar-tag">
                    <span className="kr-topbar-badge">{active.hollandSample}</span>
                </div>
            </div>

            <div className="kr-showcase-layout">
                <div className="kr-left-col" aria-live="polite">
                    <p className="kr-eyebrow">PILIH DIMENSI. RASAI IDENTITINYA.</p>

                    <div className="kr-heading-row">
                        <span className="kr-dim-badge">{active.code}</span>
                        <div>
                            <h2 className="kr-dim-title">{active.name}</h2>
                            <p className="kr-dim-subtitle">{active.subtitle}</p>
                        </div>
                    </div>

                    <p className="kr-dim-desc">{active.description}</p>

                    <div className="kr-left-meta">
                        <div className="kr-meta-chip">
                            <span className="kr-meta-label">KOD HOLLAND</span>
                            <span className="kr-meta-value">DIMENSI {active.code}</span>
                        </div>
                        <div className="kr-meta-chip">
                            <span className="kr-meta-label">FOKUS UTAMA</span>
                            <span className="kr-meta-value">{active.focus}</span>
                        </div>
                    </div>
                </div>

                <aside className="kr-right-col" aria-label="Profil dimensi">
                    <div className="kr-inspector-card">
                        <div className="kr-inspector-header">
                            <span className="kr-inspector-kicker">PROFIL DIMENSI</span>
                            <span className="kr-inspector-badge">{active.displayWord}</span>
                        </div>

                        <div className="kr-inspector-section">
                            <h3 className="kr-section-label">CIRI PERSONALITI</h3>
                            <ul className="kr-traits-list">
                                {active.traits.map((trait) => (
                                    <li key={trait}>{trait}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="kr-inspector-section">
                            <h3 className="kr-section-label">CONTOH KERJAYA SERASI</h3>
                            <div className="kr-chips-grid">
                                {active.careers.map((career) => (
                                    <span key={career} className="kr-career-chip">
                                        {career}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="kr-inspector-section">
                            <h3 className="kr-section-label">
                                CONTOH PADANAN KURSUS IPTA ({active.displayWord})
                            </h3>
                            <ul className="kr-ipta-list">
                                {active.iptaCourses.map((course) => (
                                    <li key={course}>{course}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </aside>
            </div>

            <div className="kr-bottom-dock">
                <div className="kr-dock-inner" role="tablist" aria-label="Pilih dimensi RIASEC">
                    <button
                        type="button"
                        className="kr-arrow-btn"
                        onClick={() => stepDimension(-1)}
                        aria-label="Dimensi sebelumnya"
                        title="Dimensi sebelumnya (←)"
                    >
                        ‹
                    </button>
                    {SHOWCASE_DIMENSIONS.map((dim, idx) => {
                        const isSelected = selectedIdx === idx;
                        return (
                            <button
                                key={dim.code}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                aria-label={`${dim.code} - ${dim.name}`}
                                className="kr-riasec-pill"
                                style={{ '--kr-pill-swatch': dim.palette.swatch }}
                                onClick={() => jumpToDimension(idx)}
                            >
                                <span className="kr-pill-dot" aria-hidden="true" />
                                <span className="kr-pill-code">{dim.code}</span>
                                <span className="kr-pill-name">{dim.name}</span>
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        className="kr-arrow-btn"
                        onClick={() => stepDimension(1)}
                        aria-label="Dimensi seterusnya"
                        title="Dimensi seterusnya (→)"
                    >
                        ›
                    </button>
                </div>
            </div>
        </section>
        </div>
    );
}
