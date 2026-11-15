'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Navbar }            from '../components/Navbar';
import { HeroSection }       from '../components/HeroSection';
import { LiveTicker }        from '../components/LiveTicker';
import { AgentGrid }         from '../components/AgentGrid';
import { NFTShowcase }       from '../components/NFTShowcase';
import { ProtocolFeatures }  from '../components/ProtocolFeatures';
import { Footer }            from '../components/Footer';
import { FadeIn }           from '../components/FadeIn';
import { Icon }             from '../components/Icon';
import { DemoBadge }         from '../components/DemoBadge';

/* ── Terminal trace ─────────────────────────────────────────────── */
const TRACE_LINES = [
  { delay: 0,    color: '#6E8EFB', text: '[NexusRouter]    Solicitud recibida — LC $25,000 USDC MX→CO' },
  { delay: 800,  color: '#A7B0C0', text: '[ComplianceAgent] KYC score: 876 · Tier: VERIFIED · NFT: NC-RFC123' },
  { delay: 1600, color: '#D9A957', text: '[TradeAgent]     Escrow deployed 0x1a2b... · LC-NFT #8821 minted' },
  { delay: 2400, color: '#4CB98A', text: '[YieldAgent]     $25,000 depositados en Aave V3 · APY: 4.2%' },
  { delay: 3200, color: '#6E8EFB', text: '[TradeAgent]     Entrega confirmada · Settlement iniciado' },
  { delay: 4000, color: '#4CB98A', text: '[YieldAgent]     Yield generado: +$312 USDC distribuido al seller' },
  { delay: 4800, color: '#C98D6B', text: '[AuditAgent]     Audit Bundle #42 · Merkle: 0xabc... · NFT minted' },
  { delay: 5600, color: '#4CB98A', text: '[NexusRouter]    Liquidada en 58 s · Fee: 0.3% · SPEI→USDC→PSE' },
];

function TerminalTrace() {
  const [visible, setVisible] = useState<number[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        TRACE_LINES.forEach((line, i) => {
          setTimeout(() => setVisible((prev) => [...prev, i]), line.delay);
        });
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="terminal rounded-[10px] overflow-hidden min-w-0">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-[#232934]">
        <span className="text-[#A3ABB8] text-xs font-mono">nexus-protocol / trace / LC-0042</span>
        <span className="ml-auto"><DemoBadge label="Script, sin backend" /></span>
      </div>

      <div className="space-y-2 p-5 overflow-x-auto">
        {TRACE_LINES.map((line, i) => (
          <div
            key={i}
            className="flex gap-3 text-[13px] font-mono transition-all duration-300 whitespace-nowrap"
            style={{
              opacity: visible.includes(i) ? 1 : 0,
              transform: visible.includes(i) ? 'none' : 'translateX(-8px)',
            }}
          >
            <span className="text-[#5C6575] shrink-0 select-none">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span style={{ color: line.color }}>{line.text}</span>
          </div>
        ))}
        {visible.length > 0 && visible.length < TRACE_LINES.length && (
          <div className="flex gap-2 text-xs font-mono">
            <span className="text-[#5C6575]">··</span>
            <span className="text-[#6E8EFB] blink">_</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main landing page ──────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#E8EAEE] overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <LiveTicker />

      <FadeIn y={16}>
        <AgentGrid />
      </FadeIn>

      {/* Trace */}
      <section className="py-20 md:py-28 px-4 sm:px-6 border-b border-[#232934]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-start">
          <div>
            <p className="eyebrow mb-4">Bitácora de una operación</p>
            <h2 className="font-display text-4xl md:text-5xl text-[#E8EAEE] mb-5">
              Una carta de crédito MX → CO, de principio a fin.
            </h2>
            <p className="text-[#A3ABB8] leading-relaxed max-w-md">
              Así se vería el registro de los agentes para una operación de 25,000 USDC. Es un guion de ejemplo
              que se reproduce en tu navegador; no hay backend detrás.
            </p>
          </div>
          <TerminalTrace />
        </div>
      </section>

      <FadeIn y={16}>
        <NFTShowcase />
      </FadeIn>

      <FadeIn y={16}>
        <ProtocolFeatures />
      </FadeIn>

      {/* Demo call-to-action */}
      <section className="py-20 md:py-28 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto panel p-8 md:p-12 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
          <div>
            <p className="eyebrow mb-4">Demo interactiva · 7 pasos</p>
            <h2 className="font-display text-4xl md:text-5xl text-[#E8EAEE] mb-5">
              Recorre una operación completa en un minuto.
            </h2>
            <p className="text-[#A3ABB8] leading-relaxed max-w-xl mb-8">
              KYC, escrow, carta de crédito, rendimiento, liquidación y auditoría, paso a paso y con reproducción
              automática. Los tres NFT que verás son simulados.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/demo" className="btn-primary">
                <Icon name="play" size={14} />
                Iniciar la demo
              </Link>
              <Link href="/pitch" className="btn-secondary">Ver el pitch</Link>
              <Link href="/trades" className="btn-ghost">Abrir el panel</Link>
            </div>
          </div>
          <ol className="grid grid-cols-2 gap-px bg-[#232934] border border-[#232934] rounded-[10px] overflow-hidden">
            {['KYC / AML', 'Escrow', 'LC-NFT', 'Aave V3', 'Liquidación', 'Audit-NFT'].map((l, i) => (
              <li key={l} className="bg-[#0E1116] px-4 py-4">
                <span className="font-mono text-xs text-[#A3ABB8]">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-[15px] text-[#E8EAEE] mt-1">{l}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Footer />
    </div>
  );
}
