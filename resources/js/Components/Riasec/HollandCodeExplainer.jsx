import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Layers, Sparkles } from 'lucide-react';
import { RIASEC_EDITORIAL_DIMENSIONS } from '@/Data/riasecEditorialData';

const CHARACTER_SWATCH_BY_CODE = {
    R: '#EA580C',
    I: '#2563EB',
    A: '#DB2777',
    S: '#059669',
    E: '#DC2626',
    C: '#0D9488',
};

export default function HollandCodeExplainer() {
    const [pickedCodes, setPickedCodes] = useState(['I', 'R', 'A']);

    const toggleCode = (code) => {
        setPickedCodes((prev) => {
            if (prev.includes(code)) {
                return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
            }
            if (prev.length >= 3) {
                return [...prev.slice(1), code];
            }
            return [...prev, code];
        });
    };

    const pickedMeta = pickedCodes
        .map((c) => RIASEC_EDITORIAL_DIMENSIONS.find((d) => d.code === c))
        .filter(Boolean);

    return (
        <section className="rx-formula-section" aria-labelledby="rx-formula-heading">
            <div className="rx-container">
                {/* Kepala Bahagian */}
                <div className="rx-formula-header">
                    <div className="rx-formula-header-left">
                        <h2 id="rx-formula-heading" className="rx-formula-title">
                            BAGAIMANA KOD <span className="rx-formula-highlight">3-HURUF ANDA</span> DITENTUKAN?
                        </h2>
                    </div>
                </div>

                {/* Bahagian A & Bahagian B */}
                <div className="rx-anatomy-grid">
                    <article className="rx-anatomy-slab is-part-a">
                        <div className="rx-slab-watermark" aria-hidden="true">85</div>
                        <div className="rx-slab-top">
                            <span className="rx-slab-pill">BAHAGIAN A · ITEM 1 – 85</span>
                        </div>
                        <h3 className="rx-slab-title">Tema &amp; Aktiviti Pekerjaan</h3>
                        <p className="rx-slab-desc">
                            Mengukur sejauh mana anda menyukai aktiviti harian tertentu — contohnya membaiki peralatan
                            elektronik, menganalisis eksperimen sains, melukis grafik atau membimbing rakan.
                        </p>
                    </article>

                    <article className="rx-anatomy-slab is-part-b">
                        <div className="rx-slab-watermark" aria-hidden="true">17</div>
                        <div className="rx-slab-top">
                            <span className="rx-slab-pill">BAHAGIAN B · ITEM 86 – 170</span>
                        </div>
                        <h3 className="rx-slab-title">Nama &amp; Bidang Kerjaya</h3>
                        <p className="rx-slab-desc">
                            Mengukur tarikan anda terhadap kerjaya sebenar merentasi 17 kluster kerjaya Malaysia. Tiga
                            skor dimensi tertinggi membentuk Kod Tiga-Mata Holland (seperti I-R-A atau S-E-C).
                        </p>
                    </article>
                </div>

                {/* Simulasi Interaktif Kod 3-Huruf Holland */}
                <div className="rx-simulator-box">
                    <div className="rx-simulator-left">
                        <div className="rx-sim-eyebrow">
                            <Layers size={15} aria-hidden="true" />
                            <span>SIMULASI INTERAKTIF KOD HOLLAND</span>
                        </div>
                        <h3 className="rx-sim-heading">
                            Cuba gabungkan 3 dimensi minat anda:
                        </h3>
                        <p className="rx-sim-copy">
                            Pilih mana-mana 3 huruf RIASEC untuk melihat bagaimana 3 skor tertinggi membentuk
                            identiti Kod Holland peribadi anda.
                        </p>

                        <div className="rx-sim-picker" role="group" aria-label="Pilih hingga 3 huruf dimensi RIASEC">
                            {RIASEC_EDITORIAL_DIMENSIONS.map((d) => {
                                const rankIdx = pickedCodes.indexOf(d.code);
                                const isPicked = rankIdx !== -1;
                                return (
                                    <button
                                        key={d.code}
                                        type="button"
                                        onClick={() => toggleCode(d.code)}
                                        aria-pressed={isPicked}
                                        className={`rx-sim-letter-btn ${isPicked ? 'is-picked' : ''}`}
                                        style={{
                                            '--sim-accent': CHARACTER_SWATCH_BY_CODE[d.code] || d.accent,
                                            '--sim-ink': '#ffffff',
                                        }}
                                    >
                                        <span className="rx-sim-btn-code">{d.code}</span>
                                        <span className="rx-sim-btn-name">{d.short}</span>
                                        {isPicked && <span className="rx-sim-rank">#{rankIdx + 1}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="rx-simulator-right">
                        <div className="rx-code-readout-label">
                            <Sparkles size={14} aria-hidden="true" />
                            <span>CONTOH HASIL KOD 3-HURUF ANDA</span>
                        </div>
                        <div className="rx-code-slots" aria-live="polite">
                            {pickedMeta.map((item, idx) => (
                                <React.Fragment key={item.code}>
                                    <div
                                        className="rx-code-slot"
                                        style={{
                                            '--slot-accent': CHARACTER_SWATCH_BY_CODE[item.code] || item.accent,
                                            '--slot-ink': '#ffffff',
                                        }}
                                    >
                                        <span className="rx-slot-rank">UTAMA {idx + 1}</span>
                                        <strong className="rx-slot-letter">{item.code}</strong>
                                        <span className="rx-slot-label">{item.label}</span>
                                    </div>
                                </React.Fragment>
                            ))}
                        </div>

                        <div className="rx-sim-result-footer">
                            <div className="rx-sim-combo-desc">
                                <CheckCircle2 size={16} aria-hidden="true" />
                                <span>
                                    Gabungan{' '}
                                    <strong>{pickedMeta.map((p) => p.label).join(' + ')}</strong> dipadankan secara
                                    automatik dengan syarat merit SPM &amp; kursus IPTA.
                                </span>
                            </div>
                            <Link href="/register" className="rx-sim-cta">
                                <span>DAPATKAN KOD SEBENAR</span>
                                <ArrowRight size={16} aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
