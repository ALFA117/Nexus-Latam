'use client';

import { useEffect, useState }                     from 'react';
import { useAccount }                              from 'wagmi';
import { useNexusAPI }                             from '../../../hooks/useNexusAPI';
import { useToast }                                from '../../../components/ToastProvider';
import { useTradeState, useConfirmDelivery }       from '../../../hooks/useContracts';
import { FadeIn }                                  from '../../../components/FadeIn';
import { Navbar }                                  from '../../../components/Navbar';
import Link                                        from 'next/link';

function toBytes32(str: string): `0x${string}` {
  let hex = '';
  for (let i = 0; i < Math.min(str.length, 32); i++)
    hex += str.charCodeAt(i).toString(16).padStart(2, '0');
  return `0x${hex.padEnd(64, '0')}` as `0x${string}`;
}

interface TradeDetail {
  id:             string;
  state:          string;
  sellerAddress:  string;
  buyerAddress:   string;
  amountUSDC:     string;
  complianceNFT:  string;
  lcNFT:          string;
  settlementNFT:  string;
  escrowAddress:  string;
  escrowTxHash:   string;
  yieldAPY:       string;
  yieldEarned:    string;
  totalCost:      string;
  country:        string;
  rail:           string;
  settlementTime: string;
  createdAt:      string;
}

const MOCK: TradeDetail = {
  id:             'NEXUS-8821',
  state:          'SETTLED',
  sellerAddress:  '0xcd3456789abc1234ef',
  buyerAddress:   '0x1a2b3c4d5e6f7890ab',
  amountUSDC:     '25,000',
  complianceNFT:  '#NC-89123',
  lcNFT:          '#8821',
  settlementNFT:  '#SETTLE-2291',
  escrowAddress:  '0xabc123def456789...',
  escrowTxHash:   '0x5f8e2d1c9b4a7f3e...',
  yieldAPY:       '4.2%',
  yieldEarned:    '+$312 USDC',
  totalCost:      '$75 USDC (0.3%)',
  country:        'MX',
  rail:           'SPEI',
  settlementTime: '58s',
  createdAt:      '2026-05-26 14:32 UTC',
};

const STATE_COLOR: Record<string, string> = {
  PENDING:   '#D9A957',
  FUNDED:    '#6E8EFB',
  DELIVERED: '#6E8EFB',
  SETTLED:   '#4CB98A',
  DISPUTED:  '#E06A6F',
};

const TIMELINE = [
  { step: 'Solicitud recibida',      agent: 'NexusRouter',     color: '#6E8EFB', done: true,  ts: '14:32:01' },
  { step: 'KYC/AML verificado',      agent: 'ComplianceAgent', color: '#A7B0C0', done: true,  ts: '14:32:14' },
  { step: 'ComplianceNFT acuñado',   agent: 'ComplianceAgent', color: '#A7B0C0', done: true,  ts: '14:32:21' },
  { step: 'Escrow fondado on-chain', agent: 'TradeAgent',      color: '#D9A957', done: true,  ts: '14:32:35' },
  { step: 'LC-NFT emitido',          agent: 'TradeAgent',      color: '#D9A957', done: true,  ts: '14:32:48' },
  { step: 'Fondos en Aave V3',       agent: 'YieldAgent',      color: '#4CB98A', done: true,  ts: '14:32:55' },
  { step: 'Entrega confirmada',       agent: 'TradeAgent',      color: '#D9A957', done: true,  ts: '14:33:08' },
  { step: 'Yield distribuido',        agent: 'YieldAgent',      color: '#4CB98A', done: true,  ts: '14:33:24' },
  { step: 'Settlement SPEI',         agent: 'NexusRouter',     color: '#6E8EFB', done: true,  ts: '14:33:29' },
  { step: 'Audit Bundle #42',        agent: 'AuditAgent',      color: '#C98D6B', done: true,  ts: '14:34:01' },
];

const NFTS = [
  { type: 'ComplianceNFT', id: MOCK.complianceNFT, color: '#A7B0C0', icon: '◈', collection: 'NEXUS-COMPLIANCE-MX' },
  { type: 'LC-NFT',        id: MOCK.lcNFT,         color: '#D9A957', icon: '◆', collection: 'NEXUS-LETTERS-OF-CREDIT' },
  { type: 'Settlement-NFT',id: MOCK.settlementNFT, color: '#4CB98A', icon: '⬡', collection: 'NEXUS-SETTLEMENTS' },
];

export default function TradeDetailPage({ params }: { params: { id: string } }) {
  const { getTradeStatus }           = useNexusAPI();
  const { toast }                    = useToast();
  const { isConnected }              = useAccount();
  const [trade, setTrade]            = useState<TradeDetail | null>(null);
  const [loading, setLoading]        = useState(true);
  const [confirming, setConfirming]  = useState(false);

  const tradeIdB32 = toBytes32(params.id);
  const { stateLabel: chainState }                                              = useTradeState(tradeIdB32);
  const { confirm: confirmOnChain, isPending: chainPending,
          isSuccess: chainSuccess,  error: chainError }                         = useConfirmDelivery();

  useEffect(() => {
    getTradeStatus(params.id)
      .then(d => setTrade(d as TradeDetail))
      .catch(() => setTrade({ ...MOCK, id: params.id }))
      .finally(() => setLoading(false));
  }, [params.id]);

  // React to on-chain confirmation
  useEffect(() => {
    if (chainSuccess && trade) {
      setTrade(prev => prev ? { ...prev, state: 'SETTLED' } : prev);
      toast('success', 'Settlement completo', `Fondos liberados vía ${trade.rail}. Audit-NFT acuñado.`);
      setConfirming(false);
    }
  }, [chainSuccess]);

  useEffect(() => {
    if (chainError) {
      toast('error', 'Error on-chain', chainError.message ?? 'Transacción rechazada');
      setConfirming(false);
    }
  }, [chainError]);

  async function handleConfirmDelivery() {
    if (!trade) return;
    setConfirming(true);
    toast('info', 'TradeAgent activado', 'Procesando confirmación de entrega...');

    if (isConnected) {
      // Real on-chain call — state updates via useEffect above
      confirmOnChain(tradeIdB32);
      return;
    }

    // Simulation fallback (no wallet connected)
    await new Promise(r => setTimeout(r, 2200));
    setTrade(prev => prev ? { ...prev, state: 'DELIVERED' } : prev);
    toast('success', '¡Entrega confirmada!', `Operación ${trade.id} marcada como DELIVERED. Settlement iniciando...`);
    setConfirming(false);
    await new Promise(r => setTimeout(r, 3500));
    setTrade(prev => prev ? { ...prev, state: 'SETTLED' } : prev);
    toast('success', 'Settlement completo', `Fondos liberados al vendedor vía ${trade.rail}. Audit-NFT acuñado.`);
  }

  const isAnyConfirming = confirming || chainPending;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0D11] grid-bg">
        <Navbar />
        <div className="page-inner flex items-center justify-center">
          <div className="flex items-center gap-3 text-[#6E8EFB]">
            <div className="w-5 h-5 border-2 border-[#6E8EFB] border-t-transparent rounded-full animate-spin" />
            <span className="font-orbitron text-sm">Cargando operación...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!trade) {
    return (
      <div className="min-h-screen bg-[#0B0D11] grid-bg">
        <Navbar />
        <div className="page-inner flex items-center justify-center">
        <div className="text-center">
          <p className="font-orbitron text-xl text-[#E06A6F] mb-4">Operación no encontrada</p>
          <Link href="/trades" className="btn-neon text-xs">← Volver</Link>
        </div>
        </div>
      </div>
    );
  }

  const displayState = chainState ?? trade.state;
  const stateColor   = STATE_COLOR[displayState] ?? '#fff';

  return (
    <div className="min-h-screen bg-[#0B0D11] text-white grid-bg">
      <Navbar />

      <div className="page-inner px-4 sm:px-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="py-8 border-b border-[#6E8EFB12]">
          <Link href="/trades" className="text-white/30 text-xs font-mono hover:text-[#6E8EFB] transition-colors">
            ← Centro de operaciones
          </Link>
          <div className="flex flex-wrap items-center gap-4 mt-2">
            <h1 className="font-orbitron text-2xl font-black text-white">{trade.id}</h1>
            <span
              className="clip-corner-sm text-xs font-orbitron font-black px-3 py-1.5"
              style={{ color: stateColor, background: `${stateColor}18`, border: `1px solid ${stateColor}45` }}
            >
              {displayState}
            </span>
            {chainState && (
              <span className="text-xs font-mono text-[#4CB98A80] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4CB98A] inline-block" />
                on-chain
              </span>
            )}
            <span className="text-white/30 text-xs font-mono ml-auto">{trade.createdAt}</span>
          </div>
          {/* Confirmar Entrega — solo visible cuando está FUNDED */}
          {displayState === 'FUNDED' && (
            <FadeIn>
            <div className="mt-4 p-4 glass border border-[#D9A95730] rounded-lg flex flex-wrap items-center gap-4">
              <div>
                <p className="text-[#D9A957] font-orbitron text-xs uppercase tracking-widest">Acción requerida</p>
                <p className="text-white/60 text-sm mt-0.5">El escrow está fondado. Confirma la entrega de los bienes para liberar los fondos al vendedor.</p>
                {isConnected && (
                  <p className="text-[#4CB98A60] text-xs font-mono mt-1">
                    ⬡ Wallet conectada — llamará al contrato real en Arbitrum Sepolia
                  </p>
                )}
              </div>
              <button
                className="shrink-0 clip-corner text-xs font-orbitron font-black px-5 py-2.5 transition-all duration-200 hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #D9A957, #C98D6B)', color: '#0B0D11' }}
                onClick={handleConfirmDelivery}
                disabled={isAnyConfirming}
              >
                {isAnyConfirming ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-[#0B0D11] border-t-transparent rounded-full animate-spin" />
                    PROCESANDO...
                  </>
                ) : 'Confirmar entrega'}
              </button>
            </div>
            </FadeIn>
          )}
          {/* Quick stats */}
          <div className="flex flex-wrap gap-6 mt-4">
            {[
              { l: 'Monto',      v: `$${trade.amountUSDC} USDC`, c: '#6E8EFB' },
              { l: 'País / Rail',v: `${trade.country} · ${trade.rail}`, c: '#D9A957' },
              { l: 'Settlement', v: trade.settlementTime,        c: '#4CB98A' },
              { l: 'Yield',      v: trade.yieldEarned,           c: '#4CB98A' },
              { l: 'Costo',      v: trade.totalCost,             c: '#A7B0C0' },
            ].map(s => (
              <div key={s.l}>
                <p className="text-white/30 text-xs font-mono uppercase">{s.l}</p>
                <p className="font-orbitron text-sm font-bold" style={{ color: s.c }}>{s.v}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 py-6 pb-12">

          {/* Left: NFTs + On-chain ─────────────────────────────── */}
          <div className="lg:col-span-2 space-y-5">

            {/* NFT Cards */}
            <div>
              <p className="text-white/30 text-xs font-mono uppercase tracking-widest mb-3">
                NFTs Acuñados en Esta Operación
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {NFTS.map((n) => (
                  <div
                    key={n.type}
                    className="glass clip-corner p-4 text-center card-hover"
                    style={{ borderColor: `${n.color}25` }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center text-xl float"
                      style={{ background: `${n.color}18`, border: `1px solid ${n.color}40`, color: n.color }}
                    >
                      {n.icon}
                    </div>
                    <p className="font-orbitron text-xs font-black mb-0.5" style={{ color: n.color }}>
                      {n.type}
                    </p>
                    <p className="font-mono text-sm font-bold text-white">{n.id}</p>
                    <p className="text-white/25 text-xs font-mono mt-1 truncate">{n.collection}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* On-chain data */}
            <div>
              <p className="text-white/30 text-xs font-mono uppercase tracking-widest mb-3">
                Datos On-Chain
              </p>
              <div className="glass clip-corner border-[#6E8EFB15] p-5 space-y-3">
                {[
                  { l: 'Escrow Address', v: trade.escrowAddress,  c: '#6E8EFB' },
                  { l: 'Tx Hash',        v: trade.escrowTxHash,   c: '#6E8EFB' },
                  { l: 'Buyer',          v: trade.buyerAddress,   c: '#A7B0C0' },
                  { l: 'Seller',         v: trade.sellerAddress,  c: '#D9A957' },
                  { l: 'Yield APY',      v: trade.yieldAPY,       c: '#4CB98A' },
                  { l: 'Network',        v: 'Arbitrum Sepolia',   c: '#6E8EFB' },
                ].map(r => (
                  <div key={r.l} className="flex items-center justify-between gap-4 border-b border-[#ffffff05] pb-2 last:border-0 last:pb-0">
                    <span className="text-white/30 text-xs font-mono shrink-0">{r.l}</span>
                    <span className="text-xs font-mono font-semibold truncate" style={{ color: r.c }}>{r.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Timeline ──────────────────────────────────── */}
          <div>
            <p className="text-white/30 text-xs font-mono uppercase tracking-widest mb-3">
              Timeline del Protocolo
            </p>
            <div className="space-y-0">
              {TIMELINE.map((t, i) => (
                <div key={i} className="flex gap-3 relative">
                  {/* Line connector */}
                  {i < TIMELINE.length - 1 && (
                    <div
                      className="absolute left-3.5 top-7 bottom-0 w-px"
                      style={{ background: `${t.color}25` }}
                    />
                  )}

                  {/* Dot */}
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 relative z-10 mt-1.5"
                    style={{
                      background: t.done ? `${t.color}20` : '#14181E',
                      border: `1px solid ${t.done ? t.color : '#ffffff15'}`,
                      boxShadow: t.done ? 'none' : 'none',
                    }}
                  >
                    {t.done
                      ? <span style={{ color: t.color }}>✓</span>
                      : <span className="text-white/20">○</span>
                    }
                  </div>

                  {/* Content */}
                  <div className="pb-4 pt-1.5 flex-1">
                    <p className="text-white/75 text-xs font-medium">{t.step}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs font-mono" style={{ color: t.color }}>{t.agent}</span>
                      <span className="text-white/20 text-xs font-mono">{t.ts}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total time */}
            <div className="glass clip-corner-sm border-[#4CB98A25] p-3 mt-2 text-center">
              <p className="text-[#4CB98A] font-orbitron text-xl font-black">
                {trade.settlementTime}
              </p>
              <p className="text-white/30 text-xs font-mono">tiempo total E2E</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
