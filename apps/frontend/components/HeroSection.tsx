'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const WORDS = ['COMERCIO B2B', 'LIQUIDEZ DIGITAL', 'TRADE FINANCE', 'COMPLIANCE IA'];

export function HeroSection() {
  const [wordIdx, setWordIdx] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [deleting, setDeleting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  /* ── Typewriter ─────────────────────────────────────────────── */
  /* With reduced motion the words still rotate, but each one appears
     whole instead of being typed and erased letter by letter. */
  useEffect(() => {
    const target = WORDS[wordIdx];
    let timer: ReturnType<typeof setTimeout>;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (still) {
      if (displayed !== target) {
        setDisplayed(target);
        setDeleting(false);
      } else {
        timer = setTimeout(() => setWordIdx((i) => (i + 1) % WORDS.length), 3000);
      }
    } else if (!deleting && displayed.length < target.length) {
      timer = setTimeout(() => setDisplayed(target.slice(0, displayed.length + 1)), 80);
    } else if (!deleting && displayed.length === target.length) {
      timer = setTimeout(() => setDeleting(true), 2200);
    } else if (deleting && displayed.length > 0) {
      timer = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 40);
    } else if (deleting && displayed.length === 0) {
      setDeleting(false);
      setWordIdx((i) => (i + 1) % WORDS.length);
    }

    return () => clearTimeout(timer);
  }, [displayed, deleting, wordIdx]);

  /* ── Particle canvas ────────────────────────────────────────── */
  /* Same network as before (120 dots at a 1280×800 hero, same colours and
     link distance), but it now scales the dot count to the hero's area
     (fewer on phones), draws sharp on retina (DPR capped at 2), stops when
     the hero is offscreen or the tab is hidden, and renders a single still
     frame when the visitor prefers reduced motion. */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let onScreen = true;
    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; alpha: number; color: string;
    }> = [];

    const colors = ['#00D4FF', '#9B30FF', '#F7B731', '#00FF94'];
    const LINK_DIST = 100;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const spawn = () => {
      const alpha = Math.random() * 0.6 + 0.1;
      particles.push({
        x:     Math.random() * width,
        y:     Math.random() * height,
        vx:    (Math.random() - 0.5) * 0.4,
        vy:    (Math.random() - 0.5) * 0.4,
        size:  Math.random() * 1.5 + 0.5,
        alpha,
        color: colors[Math.floor(Math.random() * colors.length)] +
               Math.round(alpha * 255).toString(16).padStart(2, '0'),
      });
    };

    const resize = () => {
      width  = canvas.offsetWidth;
      height = canvas.offsetHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* 120 dots on a 1280×800 hero → ~40 on a phone, never more than 140 */
      const target = Math.max(36, Math.min(140, Math.round((width * height) / 8500)));
      while (particles.length < target) spawn();
      particles.length = target;
      particles.forEach((p) => {
        p.x = Math.min(p.x, width);
        p.y = Math.min(p.y, height);
      });
    };

    const render = (move: boolean) => {
      ctx.clearRect(0, 0, width, height);

      /* Connection lines */
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          if (Math.abs(dx) > LINK_DIST || Math.abs(dy) > LINK_DIST) continue;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0,212,255,${0.08 * (1 - dist / LINK_DIST)})`;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      /* Dots */
      particles.forEach((p) => {
        if (move) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width)  p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });
    };

    const tick = () => {
      render(true);
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const sync = () => {
      const animate = onScreen && !document.hidden && !motionQuery.matches;
      if (animate && !raf) {
        raf = requestAnimationFrame(tick);
      } else if (!animate && raf) {
        stop();
      }
    };

    const onResize = () => {
      resize();
      if (!raf) render(false);
    };

    const onMotionChange = () => {
      if (motionQuery.matches) {
        stop();
        render(false);
      }
      sync();
    };

    resize();
    render(false);
    sync();

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);

    /* The hero grows after mount (web fonts load, the typewriter row settles),
       so follow the canvas box itself, not only the window size; 'resize'
       still covers devicePixelRatio changes (browser zoom). */
    let lastW = width;
    let lastH = height;
    const ro = new ResizeObserver(() => {
      if (canvas.offsetWidth === lastW && canvas.offsetHeight === lastH) return;
      lastW = canvas.offsetWidth;
      lastH = canvas.offsetHeight;
      onResize();
    });
    ro.observe(canvas);

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', sync);
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', sync);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden grid-bg pt-24 pb-28 [@media(max-height:799px)]:pt-20 [@media(max-height:799px)]:pb-[72px]"
    >
      {/* Scan line */}
      <div className="scan-line" />

      {/* Particle canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,212,255,0.07) 0%, transparent 70%)',
        }}
      />

      {/* Corner decorations */}
      <div className="absolute top-24 left-8 w-20 h-20 border-l border-t border-[#00D4FF44] pointer-events-none" />
      <div className="absolute top-24 right-8 w-20 h-20 border-r border-t border-[#00D4FF44] pointer-events-none" />
      <div className="absolute bottom-12 left-8 w-20 h-20 border-l border-b border-[#F7B73144] pointer-events-none" />
      <div className="absolute bottom-12 right-8 w-20 h-20 border-r border-b border-[#F7B73144] pointer-events-none" />

      {/* Floating hex rings */}
      <div className="absolute top-1/4 left-16 opacity-10 float-slow pointer-events-none">
        <div className="w-32 h-32 rounded-full border border-[#9B30FF] spin-slow" />
        <div className="absolute inset-4 rounded-full border border-[#00D4FF]" style={{ animation: 'spin-slow 15s linear infinite reverse' }} />
      </div>
      <div className="absolute bottom-1/4 right-16 opacity-10 float pointer-events-none">
        <div className="w-48 h-48 rounded-full border border-[#F7B731] spin-slow" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-8 [@media(max-height:799px)]:mb-6 glass border-cyan rounded-full px-4 py-2 text-xs font-mono text-[#00D4FF] uppercase tracking-widest">
          <span className="status-dot status-online" />
          ETH México 2026 · Arbitrum Track · Demo simulada
        </div>

        {/* Main title */}
        <h1 className="font-orbitron text-5xl md:text-7xl lg:text-8xl lg:[@media(max-height:719px)]:text-7xl font-black leading-none mb-4 tracking-tighter">
          <span className="glitch text-white">NEXUS</span>
          <br />
          <span className="gradient-text-cyan">LATAM</span>
        </h1>

        {/* Typewriter subtitle */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 mb-6 h-[3.75rem] sm:h-12">
          <span className="text-[#00D4FF55] font-orbitron text-sm tracking-widest uppercase whitespace-nowrap">
            PROTOCOLO DE
          </span>
          <span className="font-orbitron text-xl md:text-2xl font-bold text-white tracking-wide whitespace-nowrap text-center sm:text-left sm:min-w-[280px]">
            {displayed}
            <span className="blink text-[#00D4FF]">_</span>
          </span>
        </div>

        {/* Description */}
        <p className="text-white/60 text-base md:text-lg max-w-2xl mx-auto mb-10 [@media(max-height:799px)]:mb-8 leading-relaxed">
          5 agentes de IA que liquidan, financian y auditan el comercio B2B de LATAM
          en menos de <span className="text-[#F7B731] font-semibold">60 segundos</span>.
          Powered by{' '}
          <span className="text-[#00D4FF]">Arbitrum Stylus</span> ·{' '}
          <span className="text-[#9B30FF]">Claude AI</span> ·{' '}
          <span className="text-[#00FF94]">Bitso Business</span>
        </p>

        {/* CTA buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16 [@media(max-height:799px)]:mb-10">
          <Link href="/demo">
            <button className="btn-solid-cyan flex items-center gap-2">
              <span className="text-[#060D17]">▶</span>
              VER DEMO
            </button>
          </Link>
          <Link href="/trades">
            <button className="btn-neon">
              LANZAR PROTOCOLO
            </button>
          </Link>
          <Link href="/agents">
            <button className="inline-flex items-center gap-2 text-white/50 hover:text-[#9B30FF] text-sm font-mono transition-colors border border-white/10 hover:border-[#9B30FF40] px-5 py-3 rounded tracking-widest uppercase">
              <span style={{ color: '#9B30FF' }}>◈</span>
              Agentes IA
            </button>
          </Link>
          <a
            href="https://github.com/ALFA117/Nexus-Latam"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-white/30 hover:text-white/60 text-sm font-mono transition-colors border border-white/10 hover:border-white/20 px-5 py-3 rounded"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            GitHub
          </a>
        </div>

        {/* Stats bar — design targets, not live protocol numbers: the contracts and
            the API were never deployed, so there is no real volume to show. */}
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12">
          {[
            { value: 'Demo',   label: 'Sin volumen real', color: '#00D4FF' },
            { value: '<60s',    label: 'Settlement objetivo', color: '#F7B731' },
            { value: '5',       label: 'Agentes IA',     color: '#9B30FF' },
            { value: '0.3%',    label: 'Fee protocolo',  color: '#00FF94' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-orbitron text-2xl font-black" style={{ color: s.color, textShadow: `0 0 20px ${s.color}60` }}>
                {s.value}
              </p>
              <p className="text-white/40 text-xs uppercase tracking-wider mt-1 font-mono">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 [@media(max-height:799px)]:bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
        <span className="text-white/50 text-xs font-mono tracking-widest uppercase">Scroll</span>
        <div className="w-px h-12 [@media(max-height:799px)]:h-6 bg-gradient-to-b from-[#00D4FF] to-transparent" />
      </div>
    </section>
  );
}
