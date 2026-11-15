'use client';

import { useState }               from 'react';
import { AuditTrailTable }        from '../../components/AuditTrailTable';
import { Navbar }                 from '../../components/Navbar';
import Link                       from 'next/link';
import { DemoBadge } from '../../components/DemoBadge';

const BUNDLES = [
  { id: 42, txs: 500,  volume: '$1,250,000', merkle: '0xabc123...', ts: '2026-05-26 14:32', status: 'FINALIZED' },
  { id: 41, txs: 500,  volume: '$980,500',   merkle: '0xdef456...', ts: '2026-05-25 09:11', status: 'FINALIZED' },
  { id: 40, txs: 500,  volume: '$1,100,000', merkle: '0x789abc...', ts: '2026-05-24 18:45', status: 'FINALIZED' },
  { id: 39, txs: 500,  volume: '$870,200',   merkle: '0xfed321...', ts: '2026-05-23 11:02', status: 'FINALIZED' },
  { id: 38, txs: 312,  volume: '$620,000',   merkle: '0x654cba...', ts: '2026-05-22 22:18', status: 'OPEN' },
];

const STATUS_LABEL: Record<string, string> = { FINALIZED: 'Sellado', OPEN: 'Abierto' };

const toNumber = (v: string) => Number(v.replace(/[^0-9.]/g, '')) || 0;

const FLOW = [
  { n: '01', t: '500 transacciones', d: 'Se agrupan en un lote.' },
  { n: '02', t: 'Merkle root SHA-256', d: 'Un solo hash resume el lote.' },
  { n: '03', t: 'Audit-NFT', d: 'El hash se acuña como documento.' },
  { n: '04', t: 'IPFS + Arbitrum', d: 'Metadatos y prueba quedan fijos.' },
];

export default function AuditPage() {
  const [selected, setSelected] = useState<number | null>(null);

  /* Summary computed from the sample bundles on this page. */
  const summary = [
    { label: 'Lotes en la muestra', value: String(BUNDLES.length) },
    { label: 'Transacciones',       value: BUNDLES.reduce((s, b) => s + b.txs, 0).toLocaleString('en-US') },
    { label: 'Volumen',             value: '$' + BUNDLES.reduce((s, b) => s + toNumber(b.volume), 0).toLocaleString('en-US'), unit: 'USDC' },
    { label: 'Sellados',            value: String(BUNDLES.filter(b => b.status === 'FINALIZED').length) },
  ];

  return (
    <div className="min-h-screen bg-[#0B0D11] text-white">
      <Navbar />

      <div className="page-inner px-4 sm:px-6 max-w-[1280px] mx-auto">
        {/* Header */}
        <header className="pt-6 pb-8 border-b border-[#232934]">
          <Link href="/" className="inline-flex items-center min-h-[44px] text-sm text-[#A3ABB8] hover:text-[#E8EAEE] transition-colors">
            ← Inicio
          </Link>
          <div className="max-w-2xl mt-2">
            <div className="mb-4"><DemoBadge label="Lotes de ejemplo · no emitidos en cadena" /></div>
            <h1 className="font-display text-[34px] sm:text-[44px] text-[#E8EAEE]">
              Registro de auditoría
            </h1>
            <p className="text-[#A3ABB8] text-base mt-3 leading-relaxed">
              Cada 500 transacciones, AuditAgent sella un lote con un árbol de Merkle y acuña su raíz como Audit-NFT en Arbitrum.
            </p>
          </div>
        </header>

        {/* Summary */}
        <section aria-labelledby="resumen" className="py-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 id="resumen" className="text-sm font-medium text-[#E8EAEE]">Resumen de la muestra</h2>
            <span className="text-xs text-[#A3ABB8]">Calculado sobre los lotes listados abajo</span>
          </div>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#232934] border border-[#232934] rounded-[10px] overflow-hidden">
            {summary.map(k => (
              <div key={k.label} className="bg-[#14181E] px-4 sm:px-5 py-4 flex flex-col-reverse min-w-0">
                <dt className="text-sm text-[#A3ABB8] mt-1">{k.label}</dt>
                <dd className="font-mono text-lg sm:text-2xl text-[#E8EAEE] truncate">
                  {k.value}
                  {k.unit && <span className="text-xs text-[#A3ABB8] ml-1.5">{k.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* How it works */}
        <section aria-labelledby="como" className="mb-8">
          <h2 id="como" className="text-sm font-medium text-[#E8EAEE] mb-3">Cómo se sella un lote</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#232934] border border-[#232934] rounded-[10px] overflow-hidden">
            {FLOW.map(f => (
              <li key={f.n} className="bg-[#101318] p-4">
                <span className="font-mono text-xs text-[#6E8EFB]">{f.n}</span>
                <p className="text-[15px] text-[#E8EAEE] mt-1">{f.t}</p>
                <p className="text-sm text-[#A3ABB8] mt-0.5">{f.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 pb-16">
          {/* Bundle list */}
          <section aria-labelledby="lotes" className="min-w-0">
            <h2 id="lotes" className="text-sm font-medium text-[#E8EAEE] mb-3">Lotes recientes</h2>
            <ul className="panel overflow-hidden divide-y divide-[#232934]">
              {BUNDLES.map((b) => {
                const open = selected === b.id;
                return (
                  <li key={b.id}>
                    <button
                      onClick={() => setSelected(open ? null : b.id)}
                      aria-expanded={open}
                      className={`w-full text-left px-4 sm:px-5 py-4 transition-colors ${open ? 'bg-[#1B2029]' : 'hover:bg-[#1B2029]'}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-[15px] text-[#E8EAEE]">Lote <span className="font-mono">#{b.id}</span></span>
                          <span
                            className="inline-flex items-center gap-1.5 rounded-md text-xs px-2 py-0.5 border"
                            style={b.status === 'FINALIZED'
                              ? { color: '#4CB98A', borderColor: 'rgba(76,185,138,0.35)', background: 'rgba(76,185,138,0.08)' }
                              : { color: '#D9A957', borderColor: 'rgba(217,169,87,0.35)', background: 'rgba(217,169,87,0.08)' }}
                          >
                            {STATUS_LABEL[b.status] ?? b.status}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-[#A3ABB8]">{b.ts}</span>
                      </div>

                      <dl className="grid grid-cols-3 gap-4">
                        <div className="flex flex-col-reverse">
                          <dt className="text-xs text-[#A3ABB8]">Transacciones</dt>
                          <dd className="font-mono text-sm text-[#E8EAEE]">{b.txs}</dd>
                        </div>
                        <div className="flex flex-col-reverse">
                          <dt className="text-xs text-[#A3ABB8]">Volumen</dt>
                          <dd className="font-mono text-sm text-[#E8EAEE]">{b.volume}</dd>
                        </div>
                        <div className="flex flex-col-reverse min-w-0">
                          <dt className="text-xs text-[#A3ABB8]">Merkle root</dt>
                          <dd className="font-mono text-sm text-[#E8EAEE] truncate">{b.merkle}</dd>
                        </div>
                      </dl>

                      {open && (
                        <dl className="mt-4 pt-3 border-t border-[#232934] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                          {[
                            { k: 'Auditor',   v: 'NEXUS_AUDIT_AGENT_V1' },
                            { k: 'NFT',       v: `AUDIT #${b.id}` },
                            { k: 'Red',       v: 'Arbitrum Sepolia' },
                            { k: 'Algoritmo', v: 'SHA-256' },
                          ].map(r => (
                            <div key={r.k} className="flex justify-between gap-3">
                              <dt className="text-[#A3ABB8]">{r.k}</dt>
                              <dd className="font-mono text-[#E8EAEE] truncate">{r.v}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Sidebar: Merkle + events */}
          <aside className="space-y-6 min-w-0">
            <section aria-labelledby="arbol">
              <h2 id="arbol" className="text-sm font-medium text-[#E8EAEE] mb-3">Árbol de Merkle · lote #42</h2>
              <div className="panel p-4">
                <div className="flex justify-center">
                  <div className="px-3 py-1.5 rounded-md border border-[#6E8EFB] bg-[#6E8EFB]/10 text-center">
                    <p className="text-xs text-[#E8EAEE]">Raíz</p>
                    <p className="font-mono text-xs text-[#A3ABB8]">0xabc123...</p>
                  </div>
                </div>
                <div className="flex justify-center"><div className="w-px h-4 bg-[#323A47]" /></div>
                <div className="mx-[25%] h-px bg-[#323A47]" />
                <div className="flex gap-2 mt-0">
                  {['0xL1a...', '0xL1b...'].map((h) => (
                    <div key={h} className="flex-1 flex flex-col items-center">
                      <div className="w-px h-3 bg-[#323A47]" />
                      <div className="w-full px-2 py-1 rounded-md border border-[#323A47] bg-[#1B2029] font-mono text-xs text-center text-[#E8EAEE]">{h}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1 mt-3">
                  {['0x1a...', '0x2b...', '0x3c...', '0x4d...'].map((h) => (
                    <div key={h} className="flex-1 px-1 py-1 rounded-md border border-[#232934] text-center font-mono text-xs text-[#A3ABB8]">{h}</div>
                  ))}
                </div>
                <p className="text-center text-xs text-[#A3ABB8] my-2">9 niveles hasta las hojas</p>
                <div className="flex gap-0.5" aria-hidden="true">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div key={i} className="flex-1 h-2.5 rounded-sm bg-[#232934]" />
                  ))}
                </div>
                <p className="text-xs text-[#A3ABB8] text-center mt-1.5">500 hojas, una por transacción</p>

                <dl className="mt-4 pt-3 border-t border-[#232934] grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {[
                    { k: 'Algoritmo', v: 'SHA-256' },
                    { k: 'Niveles',   v: '9' },
                    { k: 'Hojas',     v: '500' },
                    { k: 'Nodos',     v: '1,023' },
                  ].map(r => (
                    <div key={r.k} className="flex justify-between gap-2">
                      <dt className="text-[#A3ABB8]">{r.k}</dt>
                      <dd className="font-mono text-[#E8EAEE]">{r.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            <section aria-labelledby="eventos">
              <h2 id="eventos" className="text-sm font-medium text-[#E8EAEE] mb-3">Eventos recientes</h2>
              <AuditTrailTable />
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
