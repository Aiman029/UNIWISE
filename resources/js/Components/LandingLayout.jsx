import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';

const FAQ_ITEMS = [
    {
        q: 'Bagaimana UniWise padankan kursus UPU?',
        a: 'UniWise menggabungkan gred SPM sebenar anda dengan skor 3-huruf Holland RIASEC untuk menyusun program IPTA yang anda layak dan serasi.',
    },
    {
        q: 'Berapa lama masa ujian RIASEC (IMKS)?',
        a: 'Ujian Inventori Minat Kerjaya (IMKS 2013) mengandungi 170 item ringkas dan biasanya mengambil masa sekitar 15–20 minit untuk disiapkan.',
    },
    {
        q: 'Adakah keputusan merit ikut formula rasmi?',
        a: 'Ya, pengiraan merit menggunakan formula rasmi UPU (90% akademik 8 subjek terbaik + 10% kokurikulum) sebagai panduan tapisan syarat.',
    },
    {
        q: 'Perlu bayar atau daftar akaun dulu?',
        a: 'Anda boleh meneroka direktori secara percuma. Daftar masuk akaun membolehkan anda menyimpan keputusan SPM, menjawab ujian IMKS dan melihat padanan penuh.',
    },
];

const NAV_ITEMS = [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'about', label: 'About Me', href: '/about' },
    { id: 'riasec', label: 'Kenali RIASEC', href: '/kenali-riasec' },
];

export default function LandingLayout({
    activePage = 'home',
    glideNav = false,
    navRef = null,
    footerTag = 'BIMBINGAN HALATUJU SPM · UNIWISE',
    children,
}) {
    const internalNavRef = useRef(null);
    const resolvedNavRef = navRef || internalNavRef;
    const progressBarRef = useRef(null);

    const [faqOpen, setFaqOpen] = useState(false);
    const [activeFaq, setActiveFaq] = useState(0);
    const [showToTop, setShowToTop] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(Math.max((window.scrollY / docHeight) * 100, 0), 100) : 0;
            if (progressBarRef.current) {
                progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
            }
            setShowToTop(window.scrollY > 450);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleBrandClick = (e) => {
        if (activePage === 'home') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setMobileMenuOpen(false);
        }
    };

    const sectionHref = (hash) => (activePage === 'home' ? hash : `/${hash}`);

    return (
        <div className="uw-landing">
            {/* Hairline Top Scroll Progress Bar */}
            <div className="uw-scroll-progress-track" aria-hidden="true">
                <div className="uw-scroll-progress-bar" ref={progressBarRef} />
            </div>

            {/* Navbar */}
            <div
                ref={resolvedNavRef}
                className={`uw-nav-wrap ${glideNav ? 'is-glide' : 'is-sticky'}`}
            >
                <nav className="uw-pill-nav" aria-label="Navigasi Utama">
                    <Link
                        href="/"
                        onClick={handleBrandClick}
                        className="uw-brand-pill"
                        aria-label="UniWise Utama"
                    >
                        <img
                            src="/images/uniwise-logo.png"
                            alt="UNIWISE — Choose Wise. Shape Your Future."
                            className="uw-brand-logo-img"
                        />
                    </Link>

                    <ul className="uw-nav-links">
                        {NAV_ITEMS.map((item, idx) => (
                            <React.Fragment key={item.id}>
                                {idx > 0 && (
                                    <li aria-hidden="true" className="uw-nav-sep">
                                        |
                                    </li>
                                )}
                                <li>
                                    <Link
                                        href={item.href}
                                        onClick={item.id === 'home' ? handleBrandClick : undefined}
                                        className={`uw-nav-link ${activePage === item.id ? 'is-active' : ''}`}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            </React.Fragment>
                        ))}
                    </ul>

                    <div className="uw-nav-actions uw-nav-actions-desktop">
                        <Link href="/login" className="uw-btn uw-btn-ghost-light">
                            Log Masuk
                        </Link>
                        <Link href="/register" className="uw-btn uw-btn-amber">
                            Daftar Masuk
                        </Link>
                    </div>

                    <button
                        type="button"
                        className="uw-mobile-toggle"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </nav>

                {/* Mobile Responsive Menu */}
                <div className={`uw-mobile-drawer ${mobileMenuOpen ? 'is-open' : ''}`}>
                    <div className="uw-mobile-nav-list">
                        {NAV_ITEMS.map((item) => (
                            <Link
                                key={item.id}
                                href={item.href}
                                onClick={(e) => {
                                    if (item.id === 'home' && activePage === 'home') {
                                        handleBrandClick(e);
                                    } else {
                                        setMobileMenuOpen(false);
                                    }
                                }}
                                className={`uw-mobile-nav-item ${activePage === item.id ? 'is-active' : ''}`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                    <div className="uw-mobile-actions">
                        <Link
                            href="/login"
                            onClick={() => setMobileMenuOpen(false)}
                            className="uw-btn uw-btn-ghost-light"
                        >
                            Log Masuk
                        </Link>
                        <Link
                            href="/register"
                            onClick={() => setMobileMenuOpen(false)}
                            className="uw-btn uw-btn-amber"
                        >
                            Daftar Masuk
                        </Link>
                    </div>
                </div>
            </div>

            {/* Page Content */}
            {children}

            {/* Shared Footer */}
            <footer className="uw-footer">
                <div className="uw-container">
                    <div className="uw-footer-grid">
                        <div className="uw-footer-brand">
                            <Link
                                href="/"
                                onClick={handleBrandClick}
                                className="uw-brand-pill"
                                aria-label="UniWise Utama"
                            >
                                <img
                                    src="/images/uniwise-logo.png"
                                    alt="UNIWISE — Choose Wise. Shape Your Future."
                                    className="uw-brand-logo-img"
                                />
                            </Link>
                            <p>
                                Bimbingan hala tuju lepasan SPM — padankan keputusan sebenar dengan minat kerjaya anda.
                            </p>
                        </div>

                        <div className="uw-footer-col">
                            <h5>Halaman</h5>
                            <Link href="/" onClick={handleBrandClick}>
                                Home
                            </Link>
                            <Link href="/about">About Me</Link>
                            <Link href="/kenali-riasec">Kenali RIASEC</Link>
                            <Link href="/directory">Direktori Kursus</Link>
                        </div>

                        <div className="uw-footer-col">
                            <h5>Landing</h5>
                            <a href={sectionHref('#pendekatan')}>Pendekatan UniWise</a>
                            <a href={sectionHref('#laluan')}>Terokai Laluan</a>
                            <a href={sectionHref('#hala-tuju')}>Hala Tuju</a>
                            <button
                                type="button"
                                className="uw-footer-link-btn"
                                onClick={() => setFaqOpen(true)}
                            >
                                Soalan Lazim
                            </button>
                        </div>

                        <div className="uw-footer-col">
                            <h5>Akaun</h5>
                            <Link href="/login">Log Masuk</Link>
                            <Link href="/register">Daftar Masuk</Link>
                        </div>
                    </div>

                    <div className="uw-footer-bottom">
                        <span>© 2026 UniWise. Hak cipta terpelihara.</span>
                        <span style={{ fontFamily: 'var(--uw-font-mono)', fontSize: '11px' }}>
                            {footerTag}
                        </span>
                    </div>

                    <div className="uw-footer-wordmark">UNIWISE.</div>
                </div>
            </footer>

            {/* Floating FAQ Drawer */}
            <div
                className={`uw-faq-drawer ${faqOpen ? 'open' : ''}`}
                role="dialog"
                aria-label="Soalan Lazim"
            >
                <div className="uw-faq-drawer-head">
                    <span className="uw-faq-drawer-title">Soalan Lazim (FAQ)</span>
                    <button
                        type="button"
                        className="uw-faq-close"
                        onClick={() => setFaqOpen(false)}
                        aria-label="Tutup"
                    >
                        ×
                    </button>
                </div>

                <div className="uw-faq-q-list">
                    {FAQ_ITEMS.map((item, idx) => (
                        <button
                            key={idx}
                            type="button"
                            className={`uw-faq-q-btn ${activeFaq === idx ? 'active' : ''}`}
                            onClick={() => setActiveFaq(idx)}
                        >
                            {item.q}
                        </button>
                    ))}
                </div>

                <div className="uw-faq-answer-box">{FAQ_ITEMS[activeFaq].a}</div>
            </div>

            {/* Bottom-Right Floating Actions */}
            <div className="uw-float-actions">
                <button
                    type="button"
                    className="uw-float-btn faq"
                    onClick={() => setFaqOpen((prev) => !prev)}
                    aria-label="Soalan Lazim"
                    title="Soalan Lazim (FAQ)"
                >
                    ?
                </button>
                <button
                    type="button"
                    className={`uw-float-btn uw-to-top ${showToTop ? 'show' : ''}`}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    aria-label="Kembali ke atas"
                    title="Kembali ke atas"
                >
                    ↑
                </button>
            </div>
        </div>
    );
}
