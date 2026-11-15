'use client';

import { useState, useRef, useEffect } from 'react';
import { useToast } from './ToastProvider';
import { DemoBadge } from './DemoBadge';

type Step = 'form' | 'compliance' | 'escrow' | 'confirmed';

interface TradeData {
  sellerAddress:      string;
  amountUSDC:         string;
  destinationCountry: string;
  deadlineDays:       string;
}

interface TradeResult {
  tradeId:       string;
  complianceNFT: string;
  lcNFT:         string;
  escrowTx:      string;
  yieldAPY:      string;
  settlement:    string;
  cost:          string;
}

interface LogLine {
  text:  string;
  type:  'info' | 'success' | 'cmd' | 'error' | 'agent';
  agent: string;
}

const RAILS: Record<string, string> = { MX: 'SPEI', BR: 'PIX', CO: 'PSE', AR: 'CVU', PE: 'CCI', CL: 'TEF' };

const STEPS_META = [
  { key: 'form',       label: 'Configurar',  num: 1 },
  { key: 'compliance', label: 'Compliance',  num: 2 },
  { key: 'escrow',     label: 'Escrow',      num: 3 },
  { key: 'confirmed',  label: 'Confirmado',  num: 4 },
];

function delay(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

export function TradeCreator() {
  const { toast }                 = useToast();
  const [step, setStep]           = useState<Step>('form');
  const [tradeData, setTradeData] = useState<TradeData>({
    sellerAddress: '', amountUSDC: '', destinationCountry: 'MX', deadlineDays: '30',
  });
  const [result, setResult]     = useState<TradeResult | null>(null);
  const [loading, setLoading]   = useState(false);
  const [logs, setLogs]         = useState<LogLine[]>([]);
  const logRef                  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const addLog = (text: string, type: LogLine['type'] = 'info', agent = 'SYSTEM') =>
    setLogs(prev => [...prev, { text, type, agent }]);

  const createTrade = async () => {
    setLoading(true);
    setStep('compliance');
    setLogs([]);

    try {
      addLog('Iniciando protocolo NEXUS LATAM...', 'agent', 'SYSTEM');
      await delay(500);

      /* ── Compliance ───────────────────────────────────────────── */
      addLog('Verificando identidad del comprador...', 'agent', 'ComplianceAgent');
      await delay(900);
      addLog(`curl -X POST https://api.bitso.com/v3/kyc/verify -H "BITSO-AUTH: ..."`, 'cmd', 'ComplianceAgent');
      await delay(1000);
      addLog('Validando contra listas OFAC / SAT / DIAN...', 'info', 'ComplianceAgent');
      await delay(800);
      const score    = Math.floor(Math.random() * 200) + 760;
      const compNft  = Math.floor(Math.random() * 9000) + 1000;
      addLog(`✓ Score: ${score} · Tier: VERIFIED · País: ${tradeData.destinationCountry}`, 'success', 'ComplianceAgent');
      await delay(600);
      addLog(`rare mint --contract 0x... --attribute "score=${score},tier=VERIFIED,country=${tradeData.destinationCountry}"`, 'cmd', 'ComplianceAgent');
      await delay(1200);
      addLog(`✓ ComplianceNFT #${compNft} acuñado en Arbitrum Sepolia`, 'success', 'ComplianceAgent');

      setStep('escrow');
      await delay(400);

      /* ── Route ────────────────────────────────────────────────── */
      const rail = RAILS[tradeData.destinationCountry] ?? 'SPEI';
      addLog(`Calculando ruta óptima → ${rail}...`, 'agent', 'NexusRouter');
      await delay(600);
      addLog(`✓ Ruta: Arbitrum → ${rail}. ETA: <60s`, 'success', 'NexusRouter');

      /* ── Escrow ───────────────────────────────────────────────── */
      addLog(`Creando escrow en TradeEscrow.sol (Rust/Stylus)...`, 'agent', 'TradeAgent');
      await delay(900);
      const escrowAddr = `0x${Math.random().toString(16).slice(2, 12)}`;
      addLog(`TradeEscrow::create_trade(seller=0x...${tradeData.sellerAddress.slice(-4)}, amount=${tradeData.amountUSDC}_000000)`, 'cmd', 'TradeAgent');
      await delay(1000);
      addLog(`✓ Escrow ${escrowAddr}... creado · ${tradeData.amountUSDC} USDC bloqueados`, 'success', 'TradeAgent');

      /* ── LC NFT ───────────────────────────────────────────────── */
      const lcId = Math.floor(Math.random() * 9000) + 1000;
      addLog(`Acuñando carta de crédito NFT...`, 'agent', 'TradeAgent');
      await delay(700);
      addLog(`rare mint --name "LC-#${lcId}" --attribute "amount_usdc=${tradeData.amountUSDC},status=ACTIVE,rail=${rail}"`, 'cmd', 'TradeAgent');
      await delay(1400);
      addLog(`✓ LC-NFT #${lcId} acuñado · Subasta disponible en mercado secundario`, 'success', 'TradeAgent');

      /* ── Yield ────────────────────────────────────────────────── */
      addLog(`Depositando fondos en Aave V3 vía NexusVault...`, 'agent', 'YieldAgent');
      await delay(700);
      addLog(`NexusVault::deposit(amount=${tradeData.amountUSDC}_000000, asset=USDC)`, 'cmd', 'YieldAgent');
      await delay(800);
      addLog(`✓ APY: 4.2% · Yield se distribuirá al seller en settlement`, 'success', 'YieldAgent');

      const tradeId = `NEXUS-${Date.now().toString().slice(-6)}`;
      setResult({
        tradeId,
        complianceNFT: `#${compNft}`,
        lcNFT:         `#${lcId}`,
        escrowTx:      `${escrowAddr}...`,
        yieldAPY:      '4.2%',
        settlement:    `<60s vía ${rail}`,
        cost:          '30 bps (0.3%)',
      });

      setStep('confirmed');
      addLog(`✓ Operación ${tradeId} creada (simulada)`, 'success', 'SYSTEM');
      toast('success', `Operación ${tradeId} creada`, `LC-NFT #${lcId} · ComplianceNFT #${compNft} acuñados`);
    } catch (err) {
      addLog(`ERROR: ${err}`, 'error', 'SYSTEM');
      toast('error', 'Error al crear operación', String(err));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setStep('form'); setResult(null); setLogs([]); };

  const stepIdx = STEPS_META.findIndex(s => s.key === step);

  return (
    <div className="surface rounded-[10px] overflow-hidden">
      {/* Persistent across every step -- the confirmation screen at
          the end needs this just as much as the form does. */}
      <div className="flex justify-end px-4 pt-3">
        <DemoBadge label="Simulación, sin backend real" />
      </div>
      {/* Step progress bar */}
      <div className="flex border-b border-[#232934]">
        {STEPS_META.map((s, i) => {
          const active   = s.key === step;
          const done     = i < stepIdx;
          const color    = done ? '#4CB98A' : active ? '#6E8EFB' : '#A3ABB8';
          return (
            <div
              key={s.key}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold tabular-nums transition-all"
              style={{ color, borderBottom: active ? `2px solid ${color}` : '2px solid transparent' }}
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-xs"
                style={{ background: done ? '#4CB98A30' : active ? '#6E8EFB25' : 'transparent', border: `1px solid ${color}` }}
              >
                {done ? '✓' : s.num}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          );
        })}
      </div>

      <div className="p-6">
        {/* STEP: Form */}
        {step === 'form' && (
          <div className="max-w-lg">
            <h2 className="font-display text-2xl text-[#E8EAEE] mb-2">
              Nueva operación comercial
            </h2>
            <p className="text-[#A3ABB8] text-sm mb-6">
              El flujo de abajo es un guion local (setTimeout): no llama a ningún backend ni firma nada on-chain.
            </p>
            <div className="space-y-4">
              {[
                { label: 'Dirección del vendedor', key: 'sellerAddress', placeholder: '0x...', type: 'text' },
                { label: 'Monto (USDC)',            key: 'amountUSDC',   placeholder: '25000', type: 'number' },
                { label: 'Plazo (días)',             key: 'deadlineDays', placeholder: '30',    type: 'number' },
              ].map(({ label, key, placeholder, type }) => (
                <div key={key}>
                  <label className="text-[#E8EAEE] text-sm block mb-1.5">
                    {label}
                  </label>
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={tradeData[key as keyof TradeData]}
                    onChange={e => setTradeData({ ...tradeData, [key]: e.target.value })}
                    className="w-full min-h-[44px] bg-[#0B0D11] border border-[#323A47] focus:border-[#6E8EFB] rounded-lg px-4 py-2.5 text-[#E8EAEE] text-base placeholder:text-[#A3ABB8]/70 focus:outline-none font-mono transition-colors"
                  />
                </div>
              ))}

              <div>
                <label className="text-[#E8EAEE] text-sm block mb-1.5">
                  País de destino
                </label>
                <select
                  value={tradeData.destinationCountry}
                  onChange={e => setTradeData({ ...tradeData, destinationCountry: e.target.value })}
                  className="w-full min-h-[44px] bg-[#0B0D11] border border-[#323A47] focus:border-[#6E8EFB] rounded-lg px-4 py-2.5 text-[#E8EAEE] text-base focus:outline-none transition-colors"
                >
                  {Object.entries({ MX: 'México (SPEI)', BR: 'Brasil (PIX)', CO: 'Colombia (PSE)', AR: 'Argentina (CVU)', PE: 'Perú (CCI)', CL: 'Chile (TEF)' }).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={createTrade}
                disabled={!tradeData.sellerAddress || !tradeData.amountUSDC}
                className="btn-primary w-full disabled:opacity-40"
              >
                Lanzar operación →
              </button>

              <div className="grid grid-cols-3 gap-3 pt-1">
                {[
                  { v: '0.3%',  l: 'Comisión' },
                  { v: '<60s',  l: 'Liquidación' },
                  { v: '4.2%',  l: 'APY Aave' },
                ].map(s => (
                  <div key={s.l} className="border-l border-[#232934] pl-3">
                    <p className="font-mono text-sm text-[#E8EAEE]">{s.v}</p>
                    <p className="text-[#A3ABB8] text-xs">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP: Processing */}
        {(step === 'compliance' || step === 'escrow') && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 rounded-full bg-[#6E8EFB] animate-pulse" />
              <span className="text-sm text-[#E8EAEE]">
                {step === 'compliance' ? 'ComplianceAgent verificando…' : 'TradeAgent creando el escrow…'}
              </span>
            </div>
            <Terminal logs={logs} loading={loading} logRef={logRef} />
          </div>
        )}

        {/* STEP: Confirmed */}
        {step === 'confirmed' && result && (
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-[#4CB98A] text-lg">✓</span>
              <span className="text-sm text-[#4CB98A]">
                Operación {result.tradeId} creada
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {Object.entries(result).map(([k, v]) => (
                <div
                  key={k}
                  className="rounded-md p-3 border border-[#232934] bg-[#101318]"
                >
                  <p className="text-[#A3ABB8] text-xs mb-0.5">{k}</p>
                  <p className="text-[#E8EAEE] text-sm font-mono truncate">{v}</p>
                </div>
              ))}
            </div>

            <Terminal logs={logs} loading={false} logRef={logRef} />

            <div className="flex flex-wrap gap-3 mt-4">
              <button
                onClick={reset}
                className="btn-secondary"
              >
                + Nueva operación
              </button>
              <a
                href={`/trades/${result.tradeId}`}
                className="btn-primary"
              >
                Ver operación →
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Terminal({ logs, loading, logRef }: {
  logs: LogLine[];
  loading: boolean;
  logRef: React.RefObject<HTMLDivElement>;
}) {
  return (
    <div className="terminal rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-4 py-2.5 border-b border-[#232934] font-sans">
        <span className="text-[#E8EAEE] text-[13px]">Bitácora de agentes</span><span className="text-xs text-[#A3ABB8]">· simulada</span>
        {loading && (
          <span className="ml-auto flex items-center gap-1.5 text-xs font-mono text-[#6E8EFB]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6E8EFB] animate-pulse" />
            Procesando
          </span>
        )}
      </div>

      {/* Log output */}
      <div ref={logRef} className="p-4 space-y-1 max-h-64 overflow-y-auto">
        {logs.map((line, i) => {
                    return (
            <div key={i} className="flex gap-2 text-[13px] font-mono leading-relaxed min-w-0 break-words">
              <span className="text-[#A3ABB8]/60 select-none shrink-0">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="shrink-0 text-[#A3ABB8]">
                {line.agent}
              </span>
              <span
                style={{
                  color: line.type === 'success' ? '#4CB98A'
                       : line.type === 'cmd'     ? '#C7D1FD'
                       : line.type === 'error'   ? '#E06A6F'
                       : '#E8EAEE',
                }}
              >
                {line.text}
              </span>
            </div>
          );
        })}
        {loading && (
          <div className="flex gap-2 text-xs font-mono">
            <span className="text-white/15">··</span>
            <span className="text-[#6E8EFB] blink">▍</span>
          </div>
        )}
      </div>
    </div>
  );
}
