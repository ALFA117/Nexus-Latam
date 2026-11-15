'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Icon, GithubMark } from './Icon';

/* Example operation shown in the hero. Scripted, never sent anywhere. */
const STEPS = [
  { k: 'KYC / AML',      d: 'Bitso Business · score 876',   t: '00:04', c: '#A7B0C0' },
  { k: 'Escrow',         d: 'USDC bloqueados en contrato',  t: '00:11', c: '#D9A957' },
  { k: 'Carta de crédito', d: 'LC-NFT emitida al vendedor', t: '00:19', c: '#D9A957' },
  { k: 'Rendimiento',    d: 'Aave V3 mientras llega la carga', t: '00:27', c: '#4CB98A' },
  { k: 'Liquidación',    d: 'SPEI → USDC → PSE',            t: '00:52', c: '#6E8EFB' },
  { k: 'Auditoría',      d: 'Merkle root + Audit NFT',      t: '00:58', c: '#C98D6B' },
];

const FACTS = [
  { v: '< 60 s', l: 'Liquidación objetivo' },
  { v: '5',      l: 'Agentes de IA' },
  { v: '0.3 %',  l: 'Comisión del protocolo' },
  { v: '0',      l: 'Volumen real (demo)' },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  return (
    <section id="hero" className="relative overflow-hidden border-b border-[#232934]">
      <div className="absolute inset-0 grid-bg pointer-events-none" style={{ maskImage: 'linear-gradient(to bottom, black 30%, transparent 95%)', WebkitMaskImage: 'linear-gradient(to bottom, black 30%, transparent 95%)' }} />

      <div className="relative max-w-[1328px] mx-auto px-4 sm:px-6 pt-28 md:pt-36 pb-16 md:pb-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-start">
        {/* Copy */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#323A47] px-3 py-1 text-xs text-[#A3ABB8]">
              ETH México 2026 · Arbitrum
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9A95740] px-3 py-1 text-xs text-[#D9A957]">
              <span className="status-dot status-warning" style={{ width: 6, height: 6 }} />
              Demo simulada
            </span>
          </div>

          <h1 className="font-display text-[32px] min-[380px]:text-[40px] leading-[1.05] sm:text-6xl [text-wrap:balance] lg:text-[68px] text-[#E8EAEE] mb-6">
            Comercio B2B en Latinoamérica,{' '}
            <span className="italic text-[#A3ABB8]">liquidado en menos de un minuto.</span>
          </h1>

          <p className="text-[17px] md:text-lg leading-relaxed text-[#A3ABB8] max-w-xl mb-8">
            <strong className="text-[#E8EAEE] font-medium">Nexus LATAM</strong> coordina cinco agentes de IA que verifican al
            comprador, emiten la carta de crédito, custodian los fondos y auditan cada operación, sobre
            Arbitrum Stylus y con rampas de Bitso Business.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-6">
            <Link href="/demo" className="btn-primary">
              <Icon name="play" size={14} />
              Ver la demo
            </Link>
            <Link href="/trades" className="btn-secondary">
              Abrir la app
              <Icon name="arrow" size={16} />
            </Link>
            <a href="https://github.com/ALFA117/Nexus-Latam" target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <GithubMark />
              Código
            </a>
          </div>

          <p className="text-sm text-[#A3ABB8] max-w-lg leading-relaxed">
            Prototipo de hackathon: los contratos Stylus y los agentes no están desplegados. Todo lo que ves en este
            sitio es una simulación en tu navegador.
          </p>
        </motion.div>

        {/* Example operation — a document, not a dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease }}
          className="panel overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#232934]">
            <div>
              <p className="eyebrow">Operación de ejemplo</p>
              <p className="font-mono text-sm text-[#E8EAEE] mt-1">LC-0042 · MX → CO</p>
            </div>
            <span className="text-xs text-[#D9A957] border border-[#D9A95740] rounded px-2 py-1">Simulada</span>
          </div>

          <dl className="grid grid-cols-2 border-b border-[#232934]">
            <div className="px-5 py-4 border-r border-[#232934]">
              <dt className="text-xs text-[#A3ABB8] mb-1">Monto</dt>
              <dd className="font-mono text-xl text-[#E8EAEE]">25,000.00 <span className="text-sm text-[#A3ABB8]">USDC</span></dd>
            </div>
            <div className="px-5 py-4">
              <dt className="text-xs text-[#A3ABB8] mb-1">Tiempo total</dt>
              <dd className="font-mono text-xl text-[#E8EAEE]">58 s</dd>
            </div>
          </dl>

          <ol className="px-5 py-2">
            {STEPS.map((s, i) => (
              <motion.li
                key={s.k}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 + i * 0.08, duration: 0.3 }}
                className="flex items-center gap-4 py-3 border-b border-[#232934] last:border-0"
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.c }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] text-[#E8EAEE]">{s.k}</p>
                  <p className="text-sm text-[#A3ABB8] truncate">{s.d}</p>
                </div>
                <span className="font-mono text-sm text-[#A3ABB8] shrink-0">{s.t}</span>
              </motion.li>
            ))}
          </ol>
        </motion.div>
      </div>

      {/* Facts */}
      <div className="relative max-w-[1328px] mx-auto px-4 sm:px-6 pb-16">
        <dl className="grid grid-cols-2 md:grid-cols-4 border border-[#232934] rounded-[10px] overflow-hidden bg-[#0E1116]">
          {FACTS.map((f, i) => (
            <div
              key={f.l}
              className={`px-5 py-5 ${i % 2 === 0 ? 'border-r' : 'md:border-r'} ${i < 2 ? 'border-b md:border-b-0' : ''} ${i === 3 ? 'md:border-r-0' : ''} border-[#232934]`}
            >
              <dd className="font-mono text-2xl text-[#E8EAEE]">{f.v}</dd>
              <dt className="text-sm text-[#A3ABB8] mt-1">{f.l}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
