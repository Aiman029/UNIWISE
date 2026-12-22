import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Head, Link } from '@inertiajs/react';
import LandingLayout from '@/Components/LandingLayout';

const HERO_BG_URL =
    'https://images.unsplash.com/photo-1564981797816-1043664bf78d?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

const PENDEKATAN_CARDS = [
    {
        num: '01 · GRED SPM',
        title: 'Semakan Merit Tepat',
        desc: 'Kira markah merit berasaskan 8 subjek terbaik dan tapis program yang memenuhi syarat minimum.',
    },
    {
        num: '02 · IMKS 2013',
        title: 'Profil Minat 3-Huruf',
        desc: 'Kenal pasti kecenderungan personaliti RIASEC merentasi 17 kluster kerjaya secara saintifik.',
    },
    {
        num: '03 · PADANAN IPTA',
        title: 'Cadangan Berskor',
        desc: 'Bandingkan ratusan kursus Asasi, Diploma & Sijil lengkap dengan info universiti dan temu duga.',
    },
    {
        num: '04 · SYARAT KHAS',
        title: 'Tapis Syarat Kelayakan',
        desc: 'Semak syarat subjek khusus, temu duga, ujian kesihatan dan buta warna sebelum anda memohon.',
    },
    {
        num: '05 · PERBANDINGAN',
        title: 'Banding Sebelah-Menyebelah',
        desc: 'Letak dua atau tiga program bersebelahan — tempoh, lokasi kampus, yuran dan prospek kerjaya.',
    },
];

const LALUAN_PHASES = [
    {
        id: 0,
        tab: '01 · Asasi & Tamhidi',
        accent: '#7c3aed',
        cardVariant: '',
        badge: 'Laluan 01 · Fasa Pantas',
        popular: false,
        title: 'Asasi & Tamhidi',
        desc: 'Laluan pantas ke ijazah sarjana muda untuk pelajar yang cemerlang dalam SPM.',
        meta: [
            { strong: '1 Thn', label: 'Tempoh' },
            { strong: '80+', label: 'Program' },
            { strong: 'Min. 5A', label: 'Syarat' },
        ],
        programs: ['Asasi Sains', 'Asasi Undang-undang', 'Tamhidi Perubatan'],
        nextText: '→ Terus ke Ijazah Sarjana Muda Tahun 1',
        roadmapTitle: 'Peta Hala Tuju: Lepas Asasi Apa?',
        roadmapTag: 'ALIRAN PENUH',
        steps: [
            {
                title: 'Keputusan SPM (Min. 5A)',
                desc: 'Memenuhi syarat merit tinggi bagi subjek aliran Sains atau Sastera.',
                type: 'normal',
            },
            {
                title: 'Asasi / Tamhidi (1 Tahun)',
                desc: 'Fokus persediaan akademik intensif selama 2 semester di IPTA.',
                type: 'highlight',
            },
            {
                title: 'Lepas Asasi: Ijazah Sarjana Muda Tahun 1 (3–4 Thn)',
                desc: 'Terus menyambung pengajian Ijazah di universiti awam pilihan.',
                type: 'normal',
            },
            {
                title: 'Alam Kerjaya Profesional',
                desc: 'Menceburi bidang Doktor, Jurutera, Peguam, Saintis Data & Arkitek.',
                type: 'normal',
            },
            {
                title: 'Lepas Kerjaya: Pakar Industri / Sarjana & PhD',
                desc: 'Naik taraf ke kepakaran klinikal, pensyarah atau pengurusan kanan.',
                type: 'final',
            },
        ],
    },
    {
        id: 1,
        tab: '02 · Diploma IPTA',
        accent: '#f59e0b',
        cardVariant: 'featured',
        badge: 'Laluan 02 · Paling Fleksibel',
        popular: true,
        title: 'Diploma IPTA',
        desc: 'Gabungan teori dan praktikal yang paling fleksibel — boleh terus bekerja atau sambung ijazah dengan pindahan kredit.',
        meta: [
            { strong: '2.5–3', label: 'Tahun' },
            { strong: '120+', label: 'Program' },
            { strong: '3 Kredit', label: 'Min. syarat' },
        ],
        programs: ['Sains Komputer', 'Kejururawatan', 'Seni Reka'],
        nextText: '→ Kerjaya Segera atau Ijazah Tahun 2',
        roadmapTitle: 'Peta Hala Tuju: Lepas Diploma Apa?',
        roadmapTag: '2 PILIHAN UTAMA',
        steps: [
            {
                title: 'Keputusan SPM (Min. 3 Kredit)',
                desc: 'Terbuka luas merentasi pelbagai bidang teknikal, kesihatan & pengurusan.',
                type: 'normal',
            },
            {
                title: 'Diploma IPTA (2.5–3 Tahun)',
                desc: 'Latihan industri + asas praktikal kukuh yang diiktiraf majikan.',
                type: 'highlight',
            },
            {
                title: 'Lepas Diploma (2 Pilihan Fleksibel)',
                desc: 'Sambung Ijazah Tahun 2 (Pindahan Kredit, jimat 1 thn) ATAU terus bekerja sebagai Eksekutif Muda / Pembantu Teknikal.',
                type: 'highlight',
            },
            {
                title: 'Alam Kerjaya & Pengalaman Industri',
                desc: 'Membina portfolio sebenar, kemahiran lapangan & jaringan profesional.',
                type: 'normal',
            },
            {
                title: 'Lepas Kerjaya: Kenaikan Pangkat, PJJ & Pensijilan',
                desc: 'Sambung Ijazah Separuh Masa (PJJ) sambil bekerja dan raih sijil profesional.',
                type: 'final',
            },
        ],
    },
    {
        id: 2,
        tab: '03 · Sijil & TVET',
        accent: '#0d9488',
        cardVariant: '',
        badge: 'Laluan 03 · Kemahiran Industri',
        popular: false,
        title: 'Sijil & TVET',
        desc: 'Berfokus kemahiran hands-on di politeknik dan kolej komuniti untuk masuk industri dengan pantas.',
        meta: [
            { strong: '1.5–2', label: 'Tahun' },
            { strong: '56+', label: 'Program' },
            { strong: 'Lulus', label: 'Min. SPM' },
        ],
        programs: ['Automotif', 'Kulinari', 'Aplikasi Komputer'],
        nextText: '→ Industri Segera atau Diploma Lanjutan',
        roadmapTitle: 'Peta Hala Tuju: Lepas Sijil & TVET Apa?',
        roadmapTag: 'PAKAR KEMAHIRAN',
        steps: [
            {
                title: 'Keputusan SPM (Lulus)',
                desc: 'Laluan inklusif bagi pelajar yang cenderung kepada kerja praktikal.',
                type: 'normal',
            },
            {
                title: 'Sijil & TVET (1.5–2 Tahun)',
                desc: '70% latihan bengkel, makmal dan kemahiran terus di Politeknik / Kolej Komuniti.',
                type: 'highlight',
            },
            {
                title: 'Lepas Sijil: Masuk Industri ATAU Diploma Lanjutan / DKM',
                desc: 'Mula menjana pendapatan awal atau naik taraf ke Diploma Kemahiran Malaysia.',
                type: 'normal',
            },
            {
                title: 'Juruteknik Mahir & Penyelia Industri',
                desc: 'Permintaan tinggi dalam sektor pembuatan, automotif, hospitaliti & IT.',
                type: 'normal',
            },
            {
                title: 'Lepas Kerjaya: Pengiktirafan MBOT (Ts./Tc.) & Usahawan',
                desc: 'Diiktiraf sebagai Teknologis Profesional atau bina bengkel & bisnes sendiri.',
                type: 'final',
            },
        ],
    },
    {
        id: 3,
        tab: '04 · Lepas Kerjaya',
        accent: '#9333ea',
        cardVariant: 'career-future',
        badge: 'Fasa 04 · Masa Depan & Kerjaya',
        popular: false,
        title: 'Lepas Kerjaya Apa?',
        desc: 'Perjalanan anda tidak berhenti selepas mendapat kerja pertama — ini tiga cabang pertumbuhan selepas masuk alam kerjaya untuk melonjakkan pendapatan dan kepimpinan anda.',
        isPostCareer: true,
        roadmapTitle: '3 Cabang Pertumbuhan Pasca-Kerjaya',
        roadmapTag: 'TAHAP SETERUSNYA',
        postCareerCards: [
            {
                num: '01',
                title: 'Pensijilan & Gelaran Profesional',
                desc: 'Raih kelayakan ikhtisas seperti Ir., Ts., Ar., CA atau sijil teknologi AWS/Cloud untuk melonjakkan gaji & kepakaran.',
            },
            {
                num: '02',
                title: 'Pengajian Pasca Siswazah',
                desc: 'Sambung Sarjana (Master) / MBA / PhD bagi membuka laluan ke pengurusan tertinggi, penyelidikan atau kerjaya pensyarah.',
            },
            {
                num: '03',
                title: 'Keusahawanan & Kepimpinan',
                desc: 'Melangkah sebagai Pengurus Projek, Perunding Bebas, atau Pengasas Bisnes & Startup berteraskan kepakaran anda.',
            },
        ],
    },
];

function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
}

export default function Welcome() {
    // Refs for 60fps GTA 6 Scroll-Reveal choreography
    const navRef = useRef(null);
    const gtaWrapperRef = useRef(null);
    const curtainRef = useRef(null);
    const logoStageRef = useRef(null);
    const scrollCueRef = useRef(null);
    const skipBtnRef = useRef(null);
    const heroInnerRef = useRef(null);
    const heroBgRef = useRef(null);
    const cornerTLRef = useRef(null);
    const cornerTRRef = useRef(null);
    const cornerBLRef = useRef(null);

    // Section 01 Carousel states & refs
    const totalSlides = PENDEKATAN_CARDS.length;
    const doubledCards = [...PENDEKATAN_CARDS, ...PENDEKATAN_CARDS];
    const [slideIndex, setSlideIndex] = useState(0);
    const [animateTrack, setAnimateTrack] = useState(true);
    const [perView, setPerView] = useState(3);
    const sliderPausedRef = useRef(false);

    // Section 02 Sticky Scrollytelling states & refs
    const laluanWrapperRef = useRef(null);
    const laluanProgressRef = useRef(null);
    const phaseSlideRefs = useRef([]);
    const [activePhase, setActivePhase] = useState(0);

    // 1. GTA 6-Style Seamless Scroll-Reveal Effect
    useEffect(() => {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) return;

        const computeTargetProgress = () => {
            const wrapper = gtaWrapperRef.current;
            if (!wrapper) return 0;
            const rect = wrapper.getBoundingClientRect();
            const scrollableDistance = wrapper.offsetHeight - window.innerHeight;
            if (scrollableDistance <= 0) return 1;
            return clamp(-rect.top / scrollableDistance, 0, 1);
        };

        let currentProgress = computeTargetProgress();
        let rafId = null;

        const render = () => {
            const targetProgress = computeTargetProgress();
            currentProgress += (targetProgress - currentProgress) * 0.14;
            if (Math.abs(targetProgress - currentProgress) < 0.0004) {
                currentProgress = targetProgress;
            }

            const p = currentProgress;

            // Phase 1 (0.0 -> 0.55): Logo zooms through (1.0 -> 3.4) & ivory studio curtain dissolves
            const logoPhase = clamp(p / 0.55, 0, 1);
            const easedLogo = logoPhase * logoPhase * (3 - 2 * logoPhase);
            const scale = 1 + Math.pow(logoPhase, 1.5) * 2.4;
            const curtainOpacity = 1 - clamp((p - 0.14) / 0.41, 0, 1);

            if (logoStageRef.current) {
                logoStageRef.current.style.transform = `scale(${scale.toFixed(4)})`;
                logoStageRef.current.style.opacity = `${clamp(1 - easedLogo * 1.1, 0, 1).toFixed(4)}`;
            }

            if (curtainRef.current) {
                curtainRef.current.style.opacity = `${curtainOpacity.toFixed(4)}`;
                curtainRef.current.style.pointerEvents = curtainOpacity > 0.06 ? 'auto' : 'none';
            }

            // Corner metadata & scroll cue fade out early
            const metaOpacity = clamp(1 - p / 0.18, 0, 1);
            [cornerTLRef.current, cornerTRRef.current, cornerBLRef.current].forEach((el) => {
                if (el) el.style.opacity = `${metaOpacity.toFixed(4)}`;
            });

            if (scrollCueRef.current) {
                scrollCueRef.current.style.opacity = `${metaOpacity.toFixed(4)}`;
                scrollCueRef.current.style.transform = `translate(-50%, ${(p * 42).toFixed(1)}px)`;
            }

            if (skipBtnRef.current) {
                skipBtnRef.current.style.opacity = `${metaOpacity.toFixed(4)}`;
            }

            // Reverse Ken Burns settle on hero campus photo (1.14 -> 1.0)
            const bgPhase = clamp(p / 0.78, 0, 1);
            const bgScale = 1.14 - bgPhase * 0.14;
            if (heroBgRef.current) {
                heroBgRef.current.style.transform = `scale(${bgScale.toFixed(4)})`;
            }

            // Phase 2 (0.48 -> 0.84): Navbar glides down & Hero content rises into view
            const navPhase = clamp((p - 0.48) / 0.32, 0, 1);
            const easedNav = 1 - Math.pow(1 - navPhase, 3);
            if (navRef.current) {
                navRef.current.style.transform = `translateY(${(-100 + easedNav * 100).toFixed(2)}%)`;
                navRef.current.style.opacity = `${easedNav.toFixed(4)}`;
                navRef.current.classList.toggle('is-interactive', navPhase > 0.45);
            }

            const heroPhase = clamp((p - 0.48) / 0.36, 0, 1);
            const easedHero = 1 - Math.pow(1 - heroPhase, 3);
            if (heroInnerRef.current) {
                heroInnerRef.current.style.opacity = `${easedHero.toFixed(4)}`;
                heroInnerRef.current.style.transform = `translateY(${((1 - easedHero) * 36).toFixed(2)}px)`;
            }

            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    const scrollToRevealedHero = () => {
        const wrapper = gtaWrapperRef.current;
        if (!wrapper) return;
        const scrollableDistance = wrapper.offsetHeight - window.innerHeight;
        window.scrollTo({
            top: Math.round(scrollableDistance * 0.92),
            behavior: 'smooth',
        });
    };

    // 2. Section 01 Auto Carousel Responsive & Timer Logic
    useEffect(() => {
        const computePerView = () => {
            if (window.innerWidth <= 600) return 1;
            if (window.innerWidth <= 960) return 2;
            return 3;
        };

        const handleResize = () => {
            setAnimateTrack(false);
            setPerView(computePerView());
        };

        setPerView(computePerView());
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const goSlide = useCallback((nextIdx, shouldAnimate = true) => {
        setAnimateTrack(shouldAnimate);
        setSlideIndex(nextIdx);
    }, []);

    const handleNextSlide = useCallback(() => {
        setSlideIndex((prev) => {
            // Guard against rapid clicks past cloned range
            if (prev >= totalSlides) return (prev % totalSlides) + 1;
            setAnimateTrack(true);
            return prev + 1;
        });
    }, [totalSlides]);

    const handlePrevSlide = useCallback(() => {
        if (slideIndex === 0) {
            setAnimateTrack(false);
            setSlideIndex(totalSlides);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setAnimateTrack(true);
                    setSlideIndex(totalSlides - 1);
                });
            });
        } else {
            setAnimateTrack(true);
            setSlideIndex((prev) => prev - 1);
        }
    }, [slideIndex, totalSlides]);

    useEffect(() => {
        const timer = setInterval(() => {
            if (!sliderPausedRef.current) {
                handleNextSlide();
            }
        }, 3500);
        return () => clearInterval(timer);
    }, [handleNextSlide]);

    const handleTrackTransitionEnd = (e) => {
        if (e.target !== e.currentTarget) return;
        if (slideIndex >= totalSlides) {
            goSlide(slideIndex - totalSlides, false);
        }
    };

    const centerOffset = perView === 3 ? 1 : 0;
    const centerIdx = slideIndex + centerOffset;
    const activeDotIdx = centerIdx % totalSlides;

    // 3. Section 02 Sticky Scrollytelling Logic
    useEffect(() => {
        const handleLaluanScroll = () => {
            const isMobile = window.innerWidth <= 900;
            const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (isMobile || prefersReduced) return;

            const wrapper = laluanWrapperRef.current;
            if (!wrapper) return;

            const rect = wrapper.getBoundingClientRect();
            const scrollable = wrapper.offsetHeight - window.innerHeight;
            if (scrollable <= 0) return;

            const progress = clamp(-rect.top / scrollable, 0, 1);
            if (laluanProgressRef.current) {
                laluanProgressRef.current.style.width = `${(progress * 100).toFixed(2)}%`;
            }

            const phaseIndex = Math.min(3, Math.floor(progress * 4));
            setActivePhase((prev) => (prev === phaseIndex ? prev : phaseIndex));
        };

        window.addEventListener('scroll', handleLaluanScroll, { passive: true });
        window.addEventListener('resize', handleLaluanScroll);
        handleLaluanScroll();

        return () => {
            window.removeEventListener('scroll', handleLaluanScroll);
            window.removeEventListener('resize', handleLaluanScroll);
        };
    }, []);

    const handleSelectPhaseTab = (idx) => {
        const isMobile = window.innerWidth <= 900;
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (isMobile || prefersReduced) {
            phaseSlideRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setActivePhase(idx);
            return;
        }

        const wrapper = laluanWrapperRef.current;
        if (!wrapper) return;
        const wrapperTop = wrapper.getBoundingClientRect().top + window.scrollY;
        const scrollable = wrapper.offsetHeight - window.innerHeight;
        const targetScroll = wrapperTop + scrollable * ((idx + 0.12) / 4);
        window.scrollTo({ top: Math.round(targetScroll), behavior: 'smooth' });
    };

    const skipToHalaTuju = () => {
        document.getElementById('hala-tuju')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <LandingLayout
            activePage="home"
            glideNav={true}
            navRef={navRef}
            onScrollToTop={scrollToRevealedHero}
            footerTag="SISTEM BIMBINGAN HALATUJU SPM · UNIWISE"
        >
            <Head title="UniWise — Bimbingan Halatuju Lepasan SPM" />

            {/* Seamless GTA 6-Style Scroll-Reveal Wrapper + Hero */}
            <div className="uw-gta-wrapper" ref={gtaWrapperRef}>
                <div className="uw-gta-stage">
                    {/* Layer 1: Left-Aligned Hero Section (from uniwise-landing-demo - Copy.html) */}
                    <header className="uw-hero-reveal-layer">
                        <div
                            ref={heroBgRef}
                            className="uw-hero-bg-photo"
                            style={{ backgroundImage: `url('${HERO_BG_URL}')` }}
                        />
                        <div className="uw-hero-bg-overlay" />

                        <div className="uw-hero-stage-container">
                            <div className="uw-hero-inner" ref={heroInnerRef}>
                                <span className="uw-eyebrow uw-hero-eyebrow">
                                    00 / Bimbingan Halatuju Lepasan SPM
                                </span>
                                <h1 className="uw-display-title uw-hero-title">
                                    Pilih Kursus IPTA yang{' '}
                                    <span className="uw-hero-amber-italic">Tepat</span> untuk Masa Depan.
                                </h1>
                                <p className="uw-hero-desc">
                                    Padankan keputusan <strong>SPM</strong> sebenar anda dengan profil psikometrik{' '}
                                    <strong>Holland RIASEC (IMKS 2013)</strong> untuk meneroka laluan Asasi, Diploma
                                    dan Sijil di 21 universiti awam Malaysia.
                                </p>
                                <div className="uw-hero-ctas">
                                    <Link href="/register" className="uw-btn uw-btn-purple uw-btn-lg">
                                        Mula Penilaian Percuma →
                                    </Link>
                                    <Link href="/directory" className="uw-btn uw-btn-ghost-light uw-btn-lg">
                                        Terokai 256+ Program
                                    </Link>
                                </div>
                                <div className="uw-trust-strip">
                                    <span className="uw-trust-item">
                                        <span className="uw-dot-amber" /> Formula Merit UPU (90% + 10%)
                                    </span>
                                    <span className="uw-trust-item">
                                        <span className="uw-dot-amber" /> 170 Item IMKS Rasmi
                                    </span>
                                    <span className="uw-trust-item">
                                        <span className="uw-dot-amber" /> 21 IPTA &amp; Politeknik
                                    </span>
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Layer 2: GTA 6 Luminous Studio Ivory Curtain & Zoom-Through Logo */}
                    <div
                        className="uw-gta-curtain"
                        ref={curtainRef}
                        aria-label="Pengenalan UniWise"
                    >
                        <div className="uw-gta-corner uw-gta-corner-tl" ref={cornerTLRef}>
                            UNIWISE · HALATUJU SPM
                        </div>
                        <div className="uw-gta-corner uw-gta-corner-tr" ref={cornerTRRef}>
                            21 IPTA · 256+ PROGRAM
                        </div>
                        <div className="uw-gta-corner uw-gta-corner-bl" ref={cornerBLRef}>
                            IMKS 2013
                        </div>

                        <div className="uw-gta-logo-stage" ref={logoStageRef}>
                            <img
                                src="/images/uniwise-logo.png"
                                alt="UNIWISE — Choose Wise. Shape Your Future."
                                className="uw-gta-logo-artwork"
                            />
                        </div>

                        <button
                            type="button"
                            className="uw-gta-scroll-cue"
                            ref={scrollCueRef}
                            onClick={scrollToRevealedHero}
                            aria-label="Skrol ke bawah untuk meneroka"
                        >
                            <span>Skrol Untuk Teroka</span>
                            <div className="uw-gta-scroll-line" aria-hidden="true" />
                            <div className="uw-gta-scroll-chevron" aria-hidden="true">
                                ↓
                            </div>
                        </button>

                        <button
                            type="button"
                            className="uw-gta-skip-btn"
                            ref={skipBtnRef}
                            onClick={scrollToRevealedHero}
                            aria-label="Langkau pengenalan logo"
                        >
                            Langkau ↓
                        </button>
                    </div>
                </div>
            </div>

            {/* Section 01: Pendekatan UniWise (5-Card Infinite Auto Carousel) */}
            <section className="uw-section uw-section-soft" id="pendekatan">
                <div className="uw-container">
                    <div className="uw-section-head">
                        <div>
                            <span className="uw-eyebrow">01 / Kenapa UniWise</span>
                            <h2 className="uw-display-title uw-section-title xl">
                                Pendekatan <span className="uw-accent-italic">UniWise</span>
                            </h2>
                            <p className="uw-section-sub">Keyakinan bermula sebelum memilih borang UPU.</p>
                        </div>

                        <div className="uw-slider-controls">
                            <button
                                type="button"
                                className="uw-slider-arrow"
                                onClick={handlePrevSlide}
                                aria-label="Sebelum"
                            >
                                ←
                            </button>
                            <button
                                type="button"
                                className="uw-slider-arrow"
                                onClick={handleNextSlide}
                                aria-label="Seterusnya"
                            >
                                →
                            </button>
                        </div>
                    </div>

                    <div
                        className="uw-slider"
                        onMouseEnter={() => {
                            sliderPausedRef.current = true;
                        }}
                        onMouseLeave={() => {
                            sliderPausedRef.current = false;
                        }}
                    >
                        <div
                            className="uw-slider-track"
                            onTransitionEnd={handleTrackTransitionEnd}
                            style={{
                                transition: animateTrack
                                    ? 'transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1)'
                                    : 'none',
                                transform: `translateX(-${(slideIndex * 100) / perView}%)`,
                            }}
                        >
                            {doubledCards.map((card, idx) => (
                                <div
                                    key={`${card.num}-${idx}`}
                                    className={`uw-slide ${idx === centerIdx ? 'is-center' : ''}`}
                                >
                                    <div
                                        className="uw-value-card"
                                        style={animateTrack ? undefined : { transition: 'none' }}
                                    >
                                        <span className="uw-card-num">{card.num}</span>
                                        <h3>{card.title}</h3>
                                        <p>{card.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="uw-slider-dots">
                        {PENDEKATAN_CARDS.map((card, i) => (
                            <button
                                key={card.num}
                                type="button"
                                className={`uw-slider-dot ${activeDotIdx === i ? 'active' : ''}`}
                                aria-label={`Kad ${i + 1}`}
                                onClick={() => goSlide(i, true)}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* Section 02: Terokai Laluan (4-Phase Sticky Scrollytelling) */}
            <section className="uw-laluan-section" id="laluan">
                <div className="uw-laluan-scroll-wrapper" ref={laluanWrapperRef}>
                    <div
                        className="uw-laluan-stage"
                        style={{ '--phase-accent': LALUAN_PHASES[activePhase].accent }}
                    >
                        <div className="uw-laluan-stage-inner">
                            {/* Top Bar: Title & Phase Tabs */}
                            <div className="uw-laluan-top-bar">
                                <div>
                                    <span className="uw-eyebrow">02 / Laluan Selepas SPM</span>
                                    <h2 className="uw-display-title uw-laluan-stage-title">
                                        Terokai <span className="uw-accent-italic">Laluan</span>
                                    </h2>
                                </div>

                                <div className="uw-laluan-tabs-wrap">
                                    <div
                                        className="uw-laluan-tabs"
                                        role="tablist"
                                        aria-label="Fasa Laluan Selepas SPM"
                                    >
                                        {LALUAN_PHASES.map((phase, idx) => (
                                            <button
                                                key={phase.id}
                                                type="button"
                                                role="tab"
                                                aria-selected={activePhase === idx}
                                                className={`uw-laluan-tab ${activePhase === idx ? 'is-active' : ''}`}
                                                onClick={() => handleSelectPhaseTab(idx)}
                                            >
                                                {phase.tab}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="uw-laluan-progress-track" aria-hidden="true">
                                        <div className="uw-laluan-progress-fill" ref={laluanProgressRef} />
                                    </div>
                                </div>
                            </div>

                            {/* 4 Phase Slides Viewport */}
                            <div className="uw-laluan-slides-viewport">
                                {LALUAN_PHASES.map((phase, idx) => (
                                    <div
                                        key={phase.id}
                                        ref={(el) => {
                                            phaseSlideRefs.current[idx] = el;
                                        }}
                                        className={`uw-laluan-phase-slide ${activePhase === idx ? 'is-active' : ''}`}
                                    >
                                        {/* Left Route Focus Card */}
                                        <article
                                            className={`uw-route-card ${phase.cardVariant}`}
                                            style={{ '--route': phase.accent }}
                                        >
                                            <div className="uw-route-top">
                                                <span className="uw-route-badge">{phase.badge}</span>
                                                {phase.popular && (
                                                    <span className="uw-popular-tag">★ Paling Popular</span>
                                                )}
                                            </div>
                                            <h3>{phase.title}</h3>
                                            <p>{phase.desc}</p>

                                            {phase.isPostCareer ? (
                                                <div style={{ marginTop: '8px' }}>
                                                    <Link
                                                        href="/directory"
                                                        className="uw-btn uw-btn-amber uw-btn-lg"
                                                    >
                                                        Lihat Direktori 256+ Kursus →
                                                    </Link>
                                                </div>
                                            ) : (
                                                <>
                                                    <ul className="uw-route-meta">
                                                        {phase.meta.map((m) => (
                                                            <li key={m.label}>
                                                                <strong>{m.strong}</strong>
                                                                {m.label}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                    <div className="uw-route-programs">
                                                        {phase.programs.map((prog) => (
                                                            <span key={prog}>{prog}</span>
                                                        ))}
                                                    </div>
                                                    <div className="uw-route-next">{phase.nextText}</div>
                                                </>
                                            )}
                                        </article>

                                        {/* Right Roadmap Box */}
                                        <div className="uw-roadmap-box">
                                            <div className="uw-roadmap-head">
                                                <strong>{phase.roadmapTitle}</strong>
                                                <span>{phase.roadmapTag}</span>
                                            </div>

                                            {phase.isPostCareer ? (
                                                <div className="uw-postcareer-stack">
                                                    {phase.postCareerCards.map((pc) => (
                                                        <div key={pc.num} className="uw-postcareer-card">
                                                            <div className="uw-postcareer-badge">{pc.num}</div>
                                                            <div>
                                                                <h4>{pc.title}</h4>
                                                                <p>{pc.desc}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <ol className="uw-roadmap-chain">
                                                    {phase.steps.map((st, sIdx) => (
                                                        <li
                                                            key={st.title}
                                                            data-step={sIdx + 1}
                                                            className={`uw-roadmap-node ${
                                                                st.type === 'highlight'
                                                                    ? 'is-highlight'
                                                                    : st.type === 'final'
                                                                      ? 'is-final'
                                                                      : ''
                                                            }`}
                                                        >
                                                            <div className="uw-roadmap-node-title">{st.title}</div>
                                                            <div className="uw-roadmap-node-desc">{st.desc}</div>
                                                        </li>
                                                    ))}
                                                </ol>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Sticky Stage Footer */}
                            <div className="uw-laluan-stage-foot">
                                <div className="uw-laluan-scroll-hint">
                                    <span>Skrol untuk langkah seterusnya</span>
                                    <span>·</span>
                                    <strong>
                                        Fasa {activePhase + 1} / {LALUAN_PHASES.length}
                                    </strong>
                                </div>
                                <button
                                    type="button"
                                    className="uw-laluan-skip-btn"
                                    onClick={skipToHalaTuju}
                                >
                                    Langkau ke Hala Tuju ↓
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Section 03: Hala Tuju Jelas (4 Langkah) */}
            <section className="uw-hala" id="hala-tuju">
                <div className="uw-container uw-hala-grid">
                    <div>
                        <span className="uw-eyebrow" style={{ color: '#fcd34d' }}>
                            03 / Cara Ia Berfungsi
                        </span>
                        <h2 className="uw-hala-title">
                            Hala Tuju <span>Jelas.</span>
                        </h2>
                        <p className="uw-hala-desc">
                            Empat langkah mudah — dari slip keputusan SPM ke senarai kursus yang benar-benar padan
                            dengan diri anda.
                        </p>
                        <div className="uw-mini-stats">
                            <div className="uw-mini-stat">
                                <strong>256+</strong>
                                <span>Program IPTA</span>
                            </div>
                            <div className="uw-mini-stat">
                                <strong>170</strong>
                                <span>Item IMKS</span>
                            </div>
                            <div className="uw-mini-stat">
                                <strong>21</strong>
                                <span>IPTA &amp; Politeknik</span>
                            </div>
                        </div>
                        <Link href="/register" className="uw-btn uw-btn-amber uw-btn-lg">
                            Mula Penilaian Percuma →
                        </Link>
                    </div>

                    <div className="uw-step-grid">
                        <div className="uw-step-card">
                            <span className="uw-step-num">01</span>
                            <div className="uw-step-icon">
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                                    <path d="M14 3v6h6" />
                                    <path d="M8 13h8M8 17h5" />
                                </svg>
                            </div>
                            <h3>Masukkan Gred SPM</h3>
                            <p>Isi keputusan subjek anda — markah merit dikira automatik ikut formula UPU.</p>
                        </div>

                        <div className="uw-step-card">
                            <span className="uw-step-num">02</span>
                            <div className="uw-step-icon">
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M9 11l3 3 8-8" />
                                    <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" />
                                </svg>
                            </div>
                            <h3>Jawab Ujian RIASEC</h3>
                            <p>170 item IMKS dalam ±20 minit. Tiada jawapan betul atau salah — jujur sahaja.</p>
                        </div>

                        <div className="uw-step-card">
                            <span className="uw-step-num">03</span>
                            <div className="uw-step-icon">
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
                                </svg>
                            </div>
                            <h3>Dapatkan Kod Holland</h3>
                            <p>Profil 3 huruf (cth. I-A-R) lengkap dengan penerangan personaliti dan kerjaya.</p>
                        </div>

                        <div className="uw-step-card highlight">
                            <span className="uw-step-num">04</span>
                            <div className="uw-step-icon">
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M15.5 8.5l-2 5-5 2 2-5z" />
                                </svg>
                            </div>
                            <h3>Senarai Kursus Padan</h3>
                            <p>Program diskor ikut minat + kelayakan — sedia untuk diisi dalam borang UPU.</p>
                        </div>
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
}
