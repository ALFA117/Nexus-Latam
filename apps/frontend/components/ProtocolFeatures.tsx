'use client';

import { Icon } from './Icon';

const FEATURES = [
  {
    icon: 'bolt',
    color: '#D9A957',
    title: 'Liquidación en 60 s',
    subtitle: 'Objetivo de extremo a extremo',
    description: 'Diseñado para ir de la solicitud a la liquidación en menos de 60 segundos. SPEI, PIX, PSE y CVU procesados por Bitso Business sin intervención humana.',
    tags: ['SPEI', 'PIX', 'PSE', 'CVU'],
  },
  {
    icon: 'bot',
    color: '#A7B0C0',
    title: 'IA multiagente',
    subtitle: 'Claude Opus + Prompt Caching',
    description: '5 agentes especializados operando en paralelo con Claude Opus 4.7, prompt caching de $0.30/1M tokens y adaptive thinking.',
    tags: ['Claude API', 'Prompt Cache', 'Adaptive Think'],
  },
  {
    icon: 'link',
    color: '#6E8EFB',
    title: 'Arbitrum Stylus',
    subtitle: 'Smart Contracts en Rust',
    description: 'Contratos TradeEscrow, BatchPayment, NexusVault y ComplianceRegistry escritos en Rust con Arbitrum Stylus. Gas 100x más barato.',
    tags: ['Rust', 'Stylus SDK', 'EVM-compatible'],
  },
  {
    icon: 'trend',
    color: '#4CB98A',
    title: 'Rendimiento automático',
    subtitle: 'Aave V3 Integration',
    description: 'Los fondos en escrow generan yield en Aave V3 vía NexusVault. 20% del rendimiento se distribuye automáticamente al seller.',
    tags: ['Aave V3', 'Auto-yield', '20% split'],
  },
  {
    icon: 'shield',
    color: '#C98D6B',
    title: 'Cumplimiento on-chain',
    subtitle: 'KYC/AML Inmutable',
    description: 'ComplianceNFT acuñado con score 0-1000, tier BASIC/VERIFIED/PREMIUM y vigencia. Validación automática en cada operación.',
    tags: ['KYC/AML', 'NFT Score', 'FATF Ready'],
  },
  {
    icon: 'globe',
    color: '#6E8EFB',
    title: 'Rieles de pago LATAM',
    subtitle: '6 países, múltiples rieles',
    description: 'MX-SPEI, BR-PIX, CO-PSE, AR-CVU, PE-CCI, CL-TEF. Conversión automática FIAT → USDC en cada riel de pago.',
    tags: ['México', 'Brasil', 'Colombia', '+3'],
  },
];

const STACK = [
  { name: 'Arbitrum Stylus', role: 'Smart Contracts (Rust)', color: '#6E8EFB' },
  { name: 'Claude Opus 4.7', role: 'AI Agents Engine',        color: '#A7B0C0' },
  { name: 'Bitso Business',  role: 'Payments & FX',           color: '#D9A957' },
  { name: 'Rare Protocol',   role: 'NFT Minting CLI',         color: '#C98D6B' },
  { name: 'Aave V3',         role: 'Yield Optimization',      color: '#4CB98A' },
  { name: 'Next.js 14',      role: 'Dashboard Frontend',      color: '#6E8EFB' },
];

export function ProtocolFeatures() {
  return (
    <section id="protocol" className="py-20 md:py-28 px-4 sm:px-6 border-b border-[#232934]">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="eyebrow mb-4">Protocolo</p>
          <h2 className="font-display text-4xl md:text-5xl text-[#E8EAEE] mb-4">
            Infraestructura pensada para el comercio regional.
          </h2>
          <p className="text-[#A3ABB8] leading-relaxed">
            Rieles de pago locales, contratos en Rust y agentes con herramientas especializadas. Así está diseñado el
            protocolo; en este sitio se muestra como demo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
          {FEATURES.map((f, i) => (
            <article
              key={f.title}
              className={`panel p-6 flex flex-col ${i === 0 ? 'lg:col-span-2' : ''} ${i === 5 ? 'md:col-span-2 lg:col-span-1' : ''}`}
            >
              <div className="flex items-center gap-3 mb-5">
                <span
                  className="w-10 h-10 rounded-lg inline-flex items-center justify-center shrink-0"
                  style={{ color: f.color, background: `${f.color}14`, border: `1px solid ${f.color}33` }}
                >
                  <Icon name={f.icon} size={18} />
                </span>
                <span className="text-sm text-[#A3ABB8]">{f.subtitle}</span>
              </div>
              <h3 className={`font-display text-[#E8EAEE] mb-3 ${i === 0 ? 'text-3xl' : 'text-2xl'}`}>{f.title}</h3>
              <p className="text-[15px] text-[#A3ABB8] leading-relaxed mb-5 max-w-xl">{f.description}</p>
              <div className="flex flex-wrap gap-2 mt-auto">
                {f.tags.map((tag) => (
                  <span key={tag} className="text-xs font-mono text-[#A3ABB8] border border-[#323A47] rounded px-2 py-1">{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="grid md:grid-cols-[0.6fr_1.4fr] gap-6 md:gap-12 items-start">
          <div>
            <p className="eyebrow mb-3">Stack técnico</p>
            <p className="text-[#A3ABB8] text-[15px] leading-relaxed">Las piezas con las que se construyó el prototipo.</p>
          </div>
          <dl className="panel divide-y divide-[#232934]">
            {STACK.map((s) => (
              <div key={s.name} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <dt className="flex items-center gap-3 text-[15px] text-[#E8EAEE]">
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </dt>
                <dd className="text-sm text-[#A3ABB8] text-right">{s.role}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
