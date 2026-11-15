'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar }   from '../../components/Navbar';
import { useToast } from '../../components/ToastProvider';
import Link         from 'next/link';
import { Glyph, Icon } from '../../components/Icon';
import { DemoBadge } from '../../components/DemoBadge';

/* ── Demo steps ────────────────────────────────────────────────────── */
const STEPS = [
  {
    id: 1,
    agent: 'NexusRouter',
    color: '#6E8EFB',
    icon: '⬡',
    title: 'Solicitud recibida',
    subtitle: 'Empresa MX necesita pagar proveedor BR',
    description: 'NexusRouter clasifica la solicitud: carta de crédito por $25,000 USDC de México a Brasil vía PIX. Verifica SLA y enruta a ComplianceAgent.',
    logs: [
      { t: 0,    c: '#6E8EFB', text: '[NexusRouter] Solicitud entrante: LC $25,000 MX→BR PIX' },
      { t: 600,  c: '#ffffff44', text: '[NexusRouter] Clasificando tipo de operación...' },
      { t: 1200, c: '#4CB98A', text: '[NexusRouter] ✓ SLA < 60s OK · Enrutando a ComplianceAgent' },
    ],
    nft: null,
  },
  {
    id: 2,
    agent: 'ComplianceAgent',
    color: '#A7B0C0',
    icon: '◈',
    title: 'Verificación KYC/AML',
    subtitle: 'Bitso Business API · OFAC/SAT/DIAN check',
    description: 'ComplianceAgent verifica la identidad de comprador y vendedor vía Bitso Business. Cruza contra listas OFAC, SAT y DIAN. Score: 876/1000 → VERIFIED.',
    logs: [
      { t: 0,    c: '#A7B0C0', text: '[ComplianceAgent] POST /v3/kyc/verify → buyer 0x1a2b...' },
      { t: 700,  c: '#A7B0C0', text: '[ComplianceAgent] Cruzando OFAC/SAT/DIAN listas...' },
      { t: 1400, c: '#A7B0C0', text: '[ComplianceAgent] POST /v3/kyc/verify → seller 0xcd34...' },
      { t: 2000, c: '#4CB98A', text: '[ComplianceAgent] ✓ Score: 876 · Tier: VERIFIED · Aprobado' },
    ],
    nft: { type: 'ComplianceNFT', id: '#NC-89123', color: '#A7B0C0', icon: '◈' },
  },
  {
    id: 3,
    agent: 'NexusRouter',
    color: '#6E8EFB',
    icon: '⬡',
    title: 'Ruta óptima calculada',
    subtitle: 'Arbitrum → PIX → BRL',
    description: 'NexusRouter calcula la ruta más eficiente: USDC en Arbitrum → Bitso FX → PIX en Brasil. Quote USDC/BRL confirmado. ETA: < 60 segundos.',
    logs: [
      { t: 0,    c: '#6E8EFB', text: '[NexusRouter] GET /v3/fx/quote?from=USDC&to=BRL' },
      { t: 600,  c: '#D9A957', text: '[NexusRouter] Quote: 1 USDC = 5.47 BRL · Fee: 0.3%' },
      { t: 1200, c: '#4CB98A', text: '[NexusRouter] ✓ Ruta confirmada: Arbitrum → PIX · ETA < 60s' },
    ],
    nft: null,
  },
  {
    id: 4,
    agent: 'TradeAgent',
    color: '#D9A957',
    icon: '◆',
    title: 'Escrow + LC-NFT creados',
    subtitle: 'TradeEscrow.sol (Rust/Stylus) · Rare Protocol',
    description: 'TradeAgent despliega un escrow en TradeEscrow.sol y acuña la carta de crédito como NFT transferible en Arbitrum. Los fondos quedan bloqueados hasta confirmar entrega.',
    logs: [
      { t: 0,    c: '#D9A957', text: '[TradeAgent] TradeEscrow::create_trade(amount=25000_000000)' },
      { t: 900,  c: '#D9A957', text: '[TradeAgent] Escrow 0xa1b2c3... · 25,000 USDC bloqueados' },
      { t: 1600, c: '#D9A957', text: '[TradeAgent] rare mint --name "LC-#8821" --amount_usdc=25000' },
      { t: 2400, c: '#4CB98A', text: '[TradeAgent] ✓ LC-NFT #8821 acuñado · Disponible en mercado' },
    ],
    nft: { type: 'LC-NFT', id: '#8821', color: '#D9A957', icon: '◆' },
  },
  {
    id: 5,
    agent: 'YieldAgent',
    color: '#4CB98A',
    icon: '⬡',
    title: 'Fondos en Aave V3',
    subtitle: 'NexusVault.sol · APY 4.2%',
    description: 'YieldAgent deposita los 25,000 USDC del escrow en Aave V3 vía NexusVault. Los fondos generan yield mientras dura la operación. Split: 80% al seller, 20% al protocolo.',
    logs: [
      { t: 0,    c: '#4CB98A', text: '[YieldAgent] NexusVault::deposit(amount=25000_000000, USDC)' },
      { t: 800,  c: '#4CB98A', text: '[YieldAgent] Aave V3 pool confirmado · APY actual: 4.2%' },
      { t: 1500, c: '#4CB98A', text: '[YieldAgent] Posición activa · Generando ~$2.88/día' },
      { t: 2000, c: '#4CB98A', text: '[YieldAgent] ✓ $25,000 USDC depositados en Aave V3' },
    ],
    nft: null,
  },
  {
    id: 6,
    agent: 'TradeAgent',
    color: '#D9A957',
    icon: '◆',
    title: 'Entrega confirmada · Settlement',
    subtitle: 'Liberación del escrow + yield distribuido',
    description: 'La empresa confirmó la recepción de la mercancía. TradeAgent libera el escrow. YieldAgent distribuye el yield generado. Settlement vía PIX en Brasil completado.',
    logs: [
      { t: 0,    c: '#D9A957', text: '[TradeAgent] confirm_delivery(trade=NEXUS-8821) llamado' },
      { t: 700,  c: '#D9A957', text: '[TradeAgent] TradeEscrow::release_funds() ejecutado' },
      { t: 1300, c: '#4CB98A', text: '[YieldAgent] yield=+$312 USDC · Split: $250 seller, $62 protocol' },
      { t: 2000, c: '#6E8EFB', text: '[NexusRouter] Bitso PIX → BRL transferencia enviada' },
      { t: 2600, c: '#4CB98A', text: '[TradeAgent] ✓ SETTLED en 58s · $25,312 USDC liquidados' },
    ],
    nft: { type: 'Settlement-NFT', id: '#SETTLE-2291', color: '#4CB98A', icon: '⬡' },
  },
  {
    id: 7,
    agent: 'AuditAgent',
    color: '#C98D6B',
    icon: '◉',
    title: 'Auditoría inmutable',
    subtitle: 'Merkle Tree SHA-256 · IPFS · Arbitrum',
    description: 'AuditAgent agrega la operación al Bundle #42. Al completar 500 transacciones, genera el Merkle root SHA-256 y acuña el Audit-NFT con el hash permanente en Arbitrum.',
    logs: [
      { t: 0,    c: '#C98D6B', text: '[AuditAgent] Operación NEXUS-8821 → Bundle #42 (499/500)' },
      { t: 800,  c: '#C98D6B', text: '[AuditAgent] SHA-256 Merkle root: 0xabc123def456...' },
      { t: 1500, c: '#C98D6B', text: '[AuditAgent] rare mint --name "AUDIT #42" --merkle=0xabc...' },
      { t: 2200, c: '#C98D6B', text: '[AuditAgent] IPFS pin: QmXyz123... · Metadata subida' },
      { t: 2800, c: '#4CB98A', text: '[AuditAgent] ✓ Audit-NFT #42 acuñado · Hash permanente' },
    ],
    nft: { type: 'Audit-NFT', id: 'AUDIT #42', color: '#C98D6B', icon: '◉' },
  },
];

const TOTAL_DURATION = 3500; // ms por step en auto-play

/* ── Terminal log ──────────────────────────────────────────────────── */
function TerminalLog({ logs, running }: { logs: { t: number; c: string; text: string }[]; running: boolean }) {
  const [visible, setVisible] = useState<number[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisible([]);
    const timers = logs.map((l, i) =>
      setTimeout(() => setVisible(p => [...p, i]), l.t)
    );
    return () => timers.forEach(clearTimeout);
  }, [logs]);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [visible]);

  return (
    <div className="terminal rounded-[10px] overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-4 py-2.5 border-b border-[#232934] font-sans">
        <span className="text-[13px] text-[#E8EAEE]">Bitácora del agente</span>
        <span className="text-xs text-[#A3ABB8]">· script, sin backend</span>
        {running && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-[#A3ABB8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6E8EFB]" />
            Reproduciendo
          </span>
        )}
      </div>
      <div ref={ref} className="p-4 space-y-1.5 min-h-[160px] max-h-[220px] overflow-y-auto">
        {logs.map((l, i) => {
          const ok = l.text.includes('✓');
          const m = l.text.match(/^\[([^\]]+)\]\s*(.*)$/);
          const body = (m ? m[2] : l.text).replace('✓ ', '');
          return (
            <div
              key={i}
              className="text-[13px] font-mono leading-relaxed transition-opacity duration-300 break-words"
              style={{ opacity: visible.includes(i) ? 1 : 0 }}
            >
              {m && <span className="text-[#A3ABB8]">{m[1]} </span>}
              <span className={ok ? 'text-[#4CB98A]' : 'text-[#E8EAEE]'}>{body}</span>
            </div>
          );
        })}
        {running && visible.length < logs.length && (
          <span className="text-[#6E8EFB] text-xs font-mono blink">▍</span>
        )}
      </div>
    </div>
  );
}

/* ── On-chain document row ─────────────────────────────────────────── */
function NFTBadge({ nft }: { nft: NonNullable<typeof STEPS[0]['nft']> }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-[#232934] last:border-0">
      <span className="w-8 h-8 rounded-md border border-[#323A47] bg-[#1B2029] flex items-center justify-center text-[#A3ABB8] shrink-0">
        <Glyph g={nft.icon} size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-[#E8EAEE]">{nft.type}</p>
        <p className="font-mono text-xs text-[#A3ABB8] truncate">{nft.id}</p>
      </div>
      <span className="text-xs text-[#D9A957]">Simulado</span>
    </div>
  );
}

/* ── Main demo ─────────────────────────────────────────────────────── */
export default function DemoPage() {
  const { toast }                        = useToast();
  const [current, setCurrent]            = useState(0);
  const [playing, setPlaying]            = useState(false);
  const [logKey, setLogKey]              = useState(0);
  const [mintedNfts, setMintedNfts]      = useState<typeof STEPS[0]['nft'][]>([]);
  const [copied, setCopied]              = useState(false);
  const [completed, setCompleted]        = useState(false);
  const [stepProgress, setStepProgress]  = useState(0); // 0-100 countdown within a step
  const intervalRef                      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressRef                      = useRef<ReturnType<typeof setInterval> | null>(null);

  const step = STEPS[current];

  const goTo = (idx: number) => {
    setCurrent(idx);
    setLogKey(k => k + 1);
    if (STEPS[idx].nft && !mintedNfts.find(n => n?.id === STEPS[idx].nft?.id)) {
      setTimeout(() => {
        setMintedNfts(prev => [...prev, STEPS[idx].nft]);
      }, STEPS[idx].logs[STEPS[idx].logs.length - 1].t + 400);
    }
  };

  const stopProgress = useCallback(() => {
    if (progressRef.current) { clearInterval(progressRef.current); progressRef.current = null; }
  }, []);

  const startProgress = useCallback(() => {
    stopProgress();
    setStepProgress(0);
    const tick = 50; // ms
    const steps = TOTAL_DURATION / tick;
    let i = 0;
    progressRef.current = setInterval(() => {
      i++;
      setStepProgress(Math.min(100, (i / steps) * 100));
      if (i >= steps) stopProgress();
    }, tick);
  }, [stopProgress]);

  const startAutoPlay = () => {
    if (playing) {
      setPlaying(false);
      stopProgress();
      if (intervalRef.current) clearTimeout(intervalRef.current);
      return;
    }
    setPlaying(true);
    setCompleted(false);
    setMintedNfts([]);
    goTo(0);
    startProgress();

    let idx = 0;
    const next = () => {
      idx++;
      if (idx >= STEPS.length) {
        setPlaying(false);
        setCompleted(true);
        stopProgress();
        setStepProgress(100);
        toast('success', 'Demo completada', 'Flujo completo: KYC → Escrow → LC-NFT → Yield → Settlement → Audit en 58s');
        return;
      }
      goTo(idx);
      startProgress();
      intervalRef.current = setTimeout(next, TOTAL_DURATION);
    };
    intervalRef.current = setTimeout(next, TOTAL_DURATION);
  };

  useEffect(() => () => {
    if (intervalRef.current) clearTimeout(intervalRef.current);
    stopProgress();
  }, [stopProgress]);

  /* Keyboard navigation */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'l') {
        if (current < STEPS.length - 1) { goTo(current + 1); setPlaying(false); }
      } else if (e.key === 'ArrowLeft' || e.key === 'h') {
        if (current > 0) { goTo(current - 1); setPlaying(false); }
      } else if (e.key === ' ') {
        e.preventDefault();
        startAutoPlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, playing]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const progress = ((current + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-[#0B0D11] text-white">
      <Navbar />

      <div className="page-inner px-4 sm:px-6 max-w-[1280px] mx-auto pb-16">

        {/* Header */}
        <header className="pt-6 pb-8 border-b border-[#232934]">
          <Link href="/" className="inline-flex items-center min-h-[44px] text-sm text-[#A3ABB8] hover:text-[#E8EAEE] transition-colors">
            ← Inicio
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-6 mt-2">
            <div className="max-w-2xl">
              <div className="mb-4"><DemoBadge label="Recorrido simulado · sin contratos desplegados" /></div>
              <h1 className="font-display text-[34px] sm:text-[44px] text-[#E8EAEE]">
                Demo interactiva
              </h1>
              <p className="text-[#A3ABB8] text-base mt-3 leading-relaxed">
                El flujo completo de una carta de crédito de México a Brasil por{' '}
                <span className="font-mono text-[#E8EAEE]">25,000&nbsp;USDC</span>, paso a paso, con los cinco agentes del protocolo.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={startAutoPlay}
                className={playing ? 'btn-secondary' : 'btn-primary'}
              >
                <Icon name={playing ? 'pause' : 'play'} size={15} />
                {playing ? 'Pausar' : 'Reproducir'}
              </button>
              <button
                onClick={() => { setMintedNfts([]); goTo(0); setPlaying(false); }}
                className="btn-secondary"
              >
                Reiniciar
              </button>
              <button
                onClick={copyLink}
                className="btn-ghost"
              >
                {copied ? 'Enlace copiado' : 'Copiar enlace'}
              </button>
            </div>
          </div>
        </header>

        {/* Stepper */}
        <nav aria-label="Pasos de la demo" className="pt-6">
          <div className="flex items-center justify-between mb-3 text-sm">
            <span className="text-[#A3ABB8]">
              Paso <span className="font-mono text-[#E8EAEE]">{current + 1}</span> de <span className="font-mono">{STEPS.length}</span>
            </span>
            <span className="text-[#A3ABB8]">{step.agent}</span>
          </div>
          <div className="h-1 bg-[#1B2029] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6E8EFB] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="h-0.5 mt-1 mb-4 rounded-full overflow-hidden">
            {playing && (
              <div className="h-full bg-[#6E8EFB]/40" style={{ width: `${stepProgress}%`, transition: 'width 50ms linear' }} />
            )}
          </div>
          <ol className="grid grid-cols-7 gap-1.5">
            {STEPS.map((s, i) => {
              const state = current === i ? 'now' : i < current ? 'done' : 'next';
              return (
                <li key={s.id} className="min-w-0">
                  <button
                    onClick={() => { goTo(i); setPlaying(false); }}
                    aria-current={state === 'now' ? 'step' : undefined}
                    aria-label={`Paso ${s.id}: ${s.title}`}
                    className={`w-full min-h-[44px] flex flex-col items-center lg:items-start justify-center gap-0.5 px-1 lg:px-3 py-2 rounded-md border text-left transition-colors ${
                      state === 'now'
                        ? 'border-[#6E8EFB] bg-[#6E8EFB]/10'
                        : state === 'done'
                          ? 'border-[#323A47] bg-[#14181E] hover:border-[#4A5466]'
                          : 'border-[#232934] hover:border-[#323A47]'
                    }`}
                  >
                    <span className={`font-mono text-xs ${state === 'now' ? 'text-[#6E8EFB]' : state === 'done' ? 'text-[#4CB98A]' : 'text-[#A3ABB8]'}`}>
                      {state === 'done' ? '✓' : String(s.id).padStart(2, '0')}
                    </span>
                    <span className={`hidden lg:block text-xs truncate max-w-full ${state === 'next' ? 'text-[#A3ABB8]' : 'text-[#E8EAEE]'}`}>
                      {s.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">

          {/* Left: step detail */}
          <div className="lg:col-span-2 space-y-4 min-w-0">

            <article className="panel p-6 sm:p-8">
              <div className="flex items-baseline gap-4 mb-4">
                <span className="font-mono text-sm text-[#6E8EFB] shrink-0">{String(step.id).padStart(2, '0')}</span>
                <div className="min-w-0">
                  <h2 className="font-display text-2xl sm:text-[28px] text-[#E8EAEE]">{step.title}</h2>
                  <p className="text-sm text-[#A3ABB8] mt-1">
                    <span className="text-[#E8EAEE]">{step.agent}</span> · {step.subtitle}
                  </p>
                </div>
              </div>
              <p className="text-[#E8EAEE] text-base leading-relaxed sm:pl-9">{step.description}</p>
            </article>

            <TerminalLog
              key={`${current}-${logKey}`}
              logs={step.logs}
              running={playing}
            />

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                onClick={() => { if (current > 0) { goTo(current - 1); setPlaying(false); } }}
                disabled={current === 0}
                className="btn-ghost disabled:opacity-30"
              >
                ← Anterior
              </button>
              <span className="text-[#A3ABB8] text-xs hidden sm:block">
                Teclado: ← → para navegar · espacio para reproducir
              </span>
              <button
                onClick={() => { if (current < STEPS.length - 1) { goTo(current + 1); setPlaying(false); } }}
                disabled={current === STEPS.length - 1}
                className="btn-secondary disabled:opacity-30"
              >
                Siguiente →
              </button>
            </div>
          </div>

          {/* Right: operation + documents */}
          <aside className="space-y-4">

            <section className="panel">
              <h3 className="px-4 pt-4 pb-3 text-sm font-medium text-[#E8EAEE] border-b border-[#232934]">Operación de ejemplo</h3>
              <dl className="divide-y divide-[#232934]">
                {[
                  { k: 'ID',         v: 'NEXUS-8821' },
                  { k: 'Monto',      v: '25,000 USDC' },
                  { k: 'Ruta',       v: 'MX → BR' },
                  { k: 'Riel',       v: 'PIX' },
                  { k: 'Comisión',   v: '0.30 %' },
                  { k: 'APY (Aave)', v: '4.2 %' },
                ].map(({ k, v }) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                    <dt className="text-[#A3ABB8]">{k}</dt>
                    <dd className="font-mono text-[#E8EAEE]">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="panel">
              <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-[#232934]">
                <h3 className="text-sm font-medium text-[#E8EAEE]">Documentos on-chain</h3>
                <span className="font-mono text-xs text-[#A3ABB8]">{mintedNfts.length} / 3</span>
              </div>
              {mintedNfts.length === 0 ? (
                <p className="px-4 py-5 text-sm text-[#A3ABB8]">
                  Aparecen aquí cuando el paso correspondiente los emite (pasos 2, 4 y 6).
                </p>
              ) : (
                <div>
                  {mintedNfts.map((n, i) => n && (
                    <NFTBadge key={i} nft={n} />
                  ))}
                </div>
              )}
            </section>

            {completed && (
              <section className="panel p-4 space-y-4" style={{ borderColor: '#4CB98A55' }}>
                <div className="flex items-center gap-2 text-[#4CB98A]">
                  <Glyph g="✓" size={18} />
                  <p className="text-sm">Recorrido completo</p>
                </div>
                <dl className="grid grid-cols-2 gap-px bg-[#232934] rounded-md overflow-hidden border border-[#232934]">
                  {[
                    { l: 'Tiempo total', v: '58 s' },
                    { l: 'Rendimiento',  v: '+312 USDC' },
                    { l: 'Comisión',     v: '0.30 %' },
                    { l: 'Documentos',   v: '3 / 3' },
                  ].map(({ l, v }) => (
                    <div key={l} className="bg-[#14181E] p-3 flex flex-col-reverse">
                      <dt className="text-xs text-[#A3ABB8] mt-0.5">{l}</dt>
                      <dd className="font-mono text-base text-[#E8EAEE]">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  onClick={() => { setCompleted(false); setMintedNfts([]); goTo(0); }}
                  className="w-full btn-secondary"
                >
                  Repetir demo
                </button>
              </section>
            )}
          </aside>
        </div>

        {/* Bottom CTA */}
        <section className="mt-14 border-t border-[#232934] pt-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-[28px] text-[#E8EAEE] mb-2">
              ¿Quieres armar tu propia operación?
            </h2>
            <p className="text-[#A3ABB8] text-base leading-relaxed">
              Abre el centro de operaciones y recorre el flujo con tus datos. Todo corre simulado en el navegador; no hay contratos desplegados.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/trades" className="btn-primary">
              Abrir centro de operaciones
            </Link>
            <Link href="/agents" className="btn-secondary">
              Ver agentes
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
