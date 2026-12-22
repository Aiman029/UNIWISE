import React, { useEffect, useRef, useState } from 'react';
import { IMKS_STATS } from '@/Data/riasecEditorialData';

const CODE_CYCLES = ['R-I-C', 'I-R-A', 'A-I-S', 'S-A-E', 'E-S-C', 'C-E-I'];

export default function KineticStatsStrip() {
    const stripRef = useRef(null);
    const hasAnimatedRef = useRef(false);
    const [counts, setCounts] = useState({ items: 170, split: 85, clusters: 17 });
    const [codeLabel, setCodeLabel] = useState('3-Huruf');

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            hasAnimatedRef.current = true;
            return undefined;
        }

        const el = stripRef.current;
        if (!el) return undefined;

        let rafId = null;
        let codeTimer = null;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
                    hasAnimatedRef.current = true;
                    observer.disconnect();

                    const duration = 950;
                    let startTime = null;

                    const tick = (now) => {
                        if (startTime === null) startTime = now;
                        const progress = Math.min(Math.max((now - startTime) / duration, 0), 1);
                        const eased = 1 - Math.pow(1 - progress, 3);

                        setCounts({
                            items: Math.round(170 * eased),
                            split: Math.round(85 * eased),
                            clusters: Math.round(17 * eased),
                        });

                        if (progress < 1) {
                            rafId = requestAnimationFrame(tick);
                        } else {
                            setCounts({ items: 170, split: 85, clusters: 17 });
                        }
                    };

                    rafId = requestAnimationFrame(tick);

                    let step = 0;
                    codeTimer = window.setInterval(() => {
                        if (step < CODE_CYCLES.length) {
                            setCodeLabel(CODE_CYCLES[step]);
                            step += 1;
                        } else {
                            setCodeLabel('3-Huruf');
                            window.clearInterval(codeTimer);
                        }
                    }, 130);
                }
            },
            { threshold: 0.15 }
        );

        observer.observe(el);

        return () => {
            observer.disconnect();
            if (rafId) cancelAnimationFrame(rafId);
            if (codeTimer) window.clearInterval(codeTimer);
        };
    }, []);

    return (
        <section className="rx-stats-band" ref={stripRef} aria-label="Statistik Instrumen IMKS 2013">
            <div className="rx-container">
                <div className="rx-stats-grid">
                    {IMKS_STATS.map((stat, idx) => {
                        let renderedValue = stat.display;
                        if (stat.id === 'items') renderedValue = String(counts.items);
                        if (stat.id === 'split') renderedValue = `${counts.split} + ${counts.split}`;
                        if (stat.id === 'clusters') renderedValue = String(counts.clusters);
                        if (stat.id === 'code') renderedValue = codeLabel;

                        return (
                            <div
                                key={stat.id}
                                className="rx-stat-cell"
                                style={{ '--stat-accent': stat.accent }}
                            >
                                <div className="rx-stat-meta">
                                    <span className="rx-stat-index">0{idx + 1}</span>
                                    <span className="rx-stat-sub">{stat.sub}</span>
                                </div>
                                <strong className="rx-stat-value">{renderedValue}</strong>
                                <span className="rx-stat-label">{stat.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
