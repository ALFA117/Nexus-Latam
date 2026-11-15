'use client';

import { DemoBadge } from './DemoBadge';

const NFTS = [
  {
    type: 'ComplianceNFT',
    collection: 'NEXUS-COMPLIANCE-MX',
    id: 'NC-RFC123456',
    color: '#A7B0C0',
    gradientFrom: '#A7B0C0',
    gradientTo: '#6E8EFB',
    agent: 'Compliance Agent',
    icon: '◈',
    description: 'Certificado KYC/AML inmutable en Arbitrum. Incluye score de riesgo, tier y vigencia.',
    attributes: [
      { key: 'score',       value: '876' },
      { key: 'tier',        value: 'VERIFIED' },
      { key: 'country',     value: 'MX' },
      { key: 'valid_until', value: '2027-05-25' },
    ],
    rarity: 'COMMON',
  },
  {
    type: 'LC-NFT',
    collection: 'NEXUS-LETTERS-OF-CREDIT',
    id: 'LC-#8821',
    color: '#D9A957',
    gradientFrom: '#D9A957',
    gradientTo: '#C98D6B',
    agent: 'Trade Agent',
    icon: '◆',
    description: 'Carta de Crédito programable. Transferible en mercado secundario vía subasta.',
    attributes: [
      { key: 'amount_usdc', value: '25,000' },
      { key: 'status',      value: 'ACTIVE' },
      { key: 'trade_id',    value: '8821' },
      { key: 'expires',     value: '2026-06-01' },
    ],
    rarity: 'RARE',
  },
  {
    type: 'Audit-NFT',
    collection: 'NEXUS-AUDIT-TRAIL',
    id: 'AUDIT #42',
    color: '#C98D6B',
    gradientFrom: '#C98D6B',
    gradientTo: '#E06A6F',
    agent: 'Audit Agent',
    icon: '◉',
    description: 'Bundle de auditoría con Merkle root. 500 transacciones, hash inmutable.',
    attributes: [
      { key: 'batch',       value: '42' },
      { key: 'tx_count',    value: '500' },
      { key: 'volume',      value: '$1.25M' },
      { key: 'merkle',      value: '0xabc...' },
    ],
    rarity: 'EPIC',
  },
  {
    type: 'Settlement-NFT',
    collection: 'NEXUS-SETTLEMENTS',
    id: 'SETTLE-2291',
    color: '#4CB98A',
    gradientFrom: '#4CB98A',
    gradientTo: '#6E8EFB',
    agent: 'Trade Agent',
    icon: '⬡',
    description: 'Prueba de liquidación completa. Incluye yield generado y timestamp de confirmación.',
    attributes: [
      { key: 'amount',      value: '$25,312' },
      { key: 'yield',       value: '+$312 USDC' },
      { key: 'rail',        value: 'SPEI → USDC' },
      { key: 'time',        value: '58s' },
    ],
    rarity: 'LEGENDARY',
  },
];

const LABELS: Record<string, string> = {
  score: 'Score', tier: 'Nivel', country: 'País', valid_until: 'Vigencia',
  amount_usdc: 'Monto USDC', status: 'Estado', trade_id: 'Operación', expires: 'Vence',
  batch: 'Lote', tx_count: 'Transacciones', volume: 'Volumen', merkle: 'Merkle root',
  amount: 'Monto', yield: 'Rendimiento', rail: 'Riel', time: 'Tiempo',
};

const TITLES: Record<string, string> = {
  'ComplianceNFT':  'Certificado de cumplimiento',
  'LC-NFT':         'Carta de crédito',
  'Audit-NFT':      'Lote de auditoría',
  'Settlement-NFT': 'Comprobante de liquidación',
};

export function NFTShowcase() {
  return (
    <section id="nfts" className="py-20 md:py-28 px-4 sm:px-6 border-b border-[#232934]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">Documentos on-chain · Rare Protocol</p>
            <h2 className="font-display text-4xl md:text-5xl text-[#E8EAEE] mb-4">
              Cada paso deja un documento verificable.
            </h2>
            <p className="text-[#A3ABB8] leading-relaxed">
              Cumplimiento, carta de crédito, auditoría y liquidación se emiten como NFT en Arbitrum, para que
              comprador, vendedor y regulador lean la misma evidencia.
            </p>
          </div>
          <DemoBadge label="Ejemplos, no emitidos en cadena" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {NFTS.map((nft) => (
            <article key={nft.id} className="panel card-hover flex flex-col overflow-hidden">
              <div className="h-1" style={{ background: nft.color }} />
              <div className="p-5 flex-1 flex flex-col">
                <p className="font-mono text-xs text-[#A3ABB8] mb-3">{nft.type}</p>
                <h3 className="font-display text-2xl text-[#E8EAEE] leading-tight mb-2">{TITLES[nft.type] ?? nft.type}</h3>
                <p className="text-sm text-[#A3ABB8] leading-relaxed mb-5">{nft.description}</p>
                <dl className="mt-auto border-t border-[#232934] pt-3 space-y-2">
                  {nft.attributes.map((a) => (
                    <div key={a.key} className="flex items-baseline justify-between gap-3">
                      <dt className="text-xs text-[#A3ABB8]">{LABELS[a.key] ?? a.key}</dt>
                      <dd className="font-mono text-sm text-[#E8EAEE] text-right truncate">{a.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="px-5 py-3 border-t border-[#232934] flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#A3ABB8] truncate">{nft.id}</span>
                <span className="text-xs text-[#A3ABB8] shrink-0">{nft.agent}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
