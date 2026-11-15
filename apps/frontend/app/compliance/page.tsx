'use client';

import { useState }               from 'react';
import { useAccount }             from 'wagmi';
import { ComplianceNFTCard }      from '../../components/ComplianceNFTCard';
import { useNexusAPI }            from '../../hooks/useNexusAPI';
import { useComplianceStatus }    from '../../hooks/useContracts';
import { Navbar }                 from '../../components/Navbar';
import { FadeIn, ScaleIn }        from '../../components/FadeIn';
import Link                       from 'next/link';
import { Glyph } from '../../components/Icon';
import { DemoBadge } from '../../components/DemoBadge';

const SAMPLE_WALLETS = [
  { addr: '0x1a2b3c4d...', country: 'MX', tier: 'VERIFIED', score: 891 },
  { addr: '0xef56ab89...', country: 'BR', tier: 'PREMIUM',  score: 956 },
  { addr: '0xcd1234ef...', country: 'CO', tier: 'BASIC',    score: 612 },
];

const TIER_META: Record<string, { color: string; icon: string; desc: string }> = {
  BASIC:    { color: '#D9A957', icon: '◆', desc: 'KYC nivel básico. Ops ≤$5K' },
  VERIFIED: { color: '#6E8EFB', icon: '◈', desc: 'KYC completo. Sin límite.' },
  PREMIUM:  { color: '#4CB98A', icon: '⬡', desc: 'Due diligence avanzado.' },
};

export default function CompliancePage() {
  const [address, setAddress] = useState('');
  const [result, setResult]   = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const { getComplianceNFT }  = useNexusAPI();

  const { address: walletAddress, isConnected } = useAccount();
  const { score, tier, compliant, isLoading: compLoading } = useComplianceStatus(
    isConnected ? walletAddress : undefined
  );

  const lookup = async (addr?: string) => {
    const target = addr ?? address;
    if (!target) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await getComplianceNFT(target);
      setResult(data as Record<string, unknown>);
    } catch {
      /* mock fallback */
      setResult({
        approved:   true,
        nftId:      `NC-${Math.floor(Math.random() * 90000) + 10000}`,
        score:      Math.floor(Math.random() * 300) + 650,
        tier:       ['BASIC', 'VERIFIED', 'PREMIUM'][Math.floor(Math.random() * 3)],
        reasoning:  'Empresa verificada por NEXUS LATAM. KYC/AML FATF compliant.',
        country:    'MX',
        valid_until: '2027-05-25',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-white grid-bg">
      <Navbar />

      <div className="page-inner px-4 sm:px-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="py-8 border-b border-[#A7B0C020]">
          <Link href="/" className="text-white/30 text-xs font-mono hover:text-[#A7B0C0] transition-colors">
            ← Inicio
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-3 mt-1">
            <div>
              <h1 className="font-orbitron text-3xl sm:text-4xl text-[#E8EAEE]">
                Registro de cumplimiento
              </h1>
              <p className="text-white/40 text-xs font-mono mt-1">
                KYC/AML on-chain · ComplianceNFT · Arbitrum Sepolia
              </p>
            </div>
            <DemoBadge label="KYC simulado, sin consulta real" />
          </div>
        </div>

        {/* Tier legend */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-6">
          {Object.entries(TIER_META).map(([tier, meta], i) => (
            <ScaleIn key={tier} delay={i * 0.08}>
            <div
              className="glass clip-corner-sm p-3 flex items-center gap-3 h-full"
              style={{ borderColor: `${meta.color}25` }}
            >
              <span className="text-xl" style={{ color: meta.color }}><Glyph g={meta.icon} /></span>
              <div>
                <p className="font-orbitron text-xs font-bold" style={{ color: meta.color }}>{tier}</p>
                <p className="text-white/35 text-xs font-mono">{meta.desc}</p>
              </div>
            </div>
            </ScaleIn>
          ))}
        </div>

        {/* On-chain status — visible only when wallet is connected */}
        {isConnected && (
          <FadeIn>
          <div className="glass clip-corner border-[#A7B0C030] p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-orbitron text-xs text-[#A7B0C0] uppercase tracking-widest">
                Tu Estado On-Chain
              </p>
              <span className="flex items-center gap-1.5 text-xs font-mono text-[#4CB98A80]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4CB98A]" />
                Arbitrum Sepolia
              </span>
            </div>
            {compLoading ? (
              <div className="flex items-center gap-2 text-white/40 text-xs font-mono">
                <span className="w-3 h-3 border border-[#A7B0C0] border-t-transparent rounded-full animate-spin" />
                Leyendo contrato...
              </div>
            ) : score !== undefined ? (
              <div className="grid grid-cols-3 gap-4 text-center">
                {[
                  { label: 'Score',    value: String(score),                                 color: TIER_META[tier ?? 'BASIC']?.color ?? '#A7B0C0' },
                  { label: 'Tier',     value: tier ?? 'UNKNOWN',                             color: TIER_META[tier ?? 'BASIC']?.color ?? '#A7B0C0' },
                  { label: 'Estado',   value: compliant ? 'COMPLIANT' : 'NON-COMP',          color: compliant ? '#4CB98A' : '#E06A6F' },
                ].map(s => (
                  <div key={s.label} className="glass clip-corner-sm p-3" style={{ borderColor: `${s.color}20` }}>
                    <p className="font-orbitron text-lg font-black" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-white/30 text-xs font-mono mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-white/30 text-xs font-mono">
                Wallet conectada · Contrato pendiente de deploy en Sepolia
              </p>
            )}
          </div>
          </FadeIn>
        )}

        {/* Search box */}
        <div className="glass clip-corner p-6 mb-6 border-[#A7B0C025] relative overflow-hidden">
          {/* Scan animation while loading */}
          {loading && <div className="scan-line-anim" />}

          <p className="text-white/50 text-sm mb-4 font-mono">
            Consulta el NFT de cumplimiento KYC/AML de cualquier wallet en el protocolo.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                className="w-full bg-[#0B0D11] border border-[#A7B0C033] rounded-lg px-4 py-3 text-[#A7B0C0] text-sm placeholder-white/20 focus:outline-none focus:border-[#A7B0C0] font-mono transition-colors"
                placeholder="0x... wallet address"
                value={address}
                onChange={e => setAddress(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && lookup()}
              />
              {loading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-[#A7B0C0] border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            <button
              onClick={() => lookup()}
              disabled={loading || !address}
              className="btn-solid-cyan disabled:opacity-40 text-sm px-6 shrink-0 transition-all"
              style={{ background: loading ? '#A7B0C080' : '#A7B0C0', borderColor: '#A7B0C0', color: '#fff' }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verificando KYC...
                </span>
              ) : 'Verificar KYC'}
            </button>
          </div>

          {/* Hint */}
          <p className="text-white/20 text-xs font-mono mt-3">
            ↵ Enter · o haz click en una wallet de ejemplo ↓
          </p>
        </div>

        {/* Result */}
        {result && (
          <div className="mb-6">
            <ComplianceNFTCard data={result} />
          </div>
        )}

        {/* Sample wallets */}
        <div className="mb-12">
          <p className="text-white/30 text-xs font-mono uppercase tracking-widest mb-3">
            Wallets de ejemplo — click para consultar
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SAMPLE_WALLETS.map((w, i) => {
              const meta = TIER_META[w.tier];
              return (
                <ScaleIn key={w.addr} delay={i * 0.1}>
                <button
                  onClick={() => { setAddress(w.addr); lookup(w.addr); }}
                  className="w-full glass clip-corner-sm p-3 text-left card-hover transition-all"
                  style={{ borderColor: `${meta.color}25` }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs text-white/50 truncate">{w.addr}</span>
                    <span className="font-orbitron text-xs font-bold" style={{ color: meta.color }}>
                      <Glyph g={meta.icon} /> {w.tier}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${(w.score / 1000) * 100}%`,
                          background: `linear-gradient(90deg, ${meta.color}88, ${meta.color})`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-mono font-bold" style={{ color: meta.color }}>
                      {w.score}
                    </span>
                  </div>
                  <p className="text-white/25 text-xs font-mono mt-1">{w.country}</p>
                </button>
                </ScaleIn>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
