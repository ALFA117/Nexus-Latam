'use client';
import Link from 'next/link';
import { GithubMark, NexusMark } from './Icon';

const LINKS = [
  { label: 'Demo interactiva', href: '/demo' },
  { label: 'Pitch',            href: '/pitch' },
  { label: 'Agentes de IA',    href: '/agents' },
  { label: 'Operaciones',      href: '/trades' },
  { label: 'Yield vault',      href: '/yield' },
  { label: 'Cumplimiento KYC', href: '/compliance' },
  { label: 'Auditoría',        href: '/audit' },
];

const CHAIN = [
  { l: 'Red',        v: 'Arbitrum Sepolia' },
  { l: 'Chain ID',   v: '421614' },
  { l: 'Moneda',     v: 'USDC + ETH' },
  { l: 'Contratos',  v: 'Sin desplegar', warn: true },
  { l: 'Datos',      v: 'Simulados', warn: true },
];

export function Footer() {
  return (
    <footer className="border-t border-[#232934] bg-[#0E1116] pt-16 pb-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr] gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <NexusMark size={28} />
              <span className="text-[15px] font-semibold text-[#E8EAEE]">
                Nexus <span className="text-[#A3ABB8] font-normal">LATAM</span>
              </span>
            </div>
            <p className="text-[#A3ABB8] text-[15px] leading-relaxed max-w-sm mb-6">
              Protocolo autónomo de financiamiento comercial B2B para Latinoamérica. Prototipo presentado en
              ETH México 2026 con Arbitrum Stylus, Claude y Bitso Business.
            </p>
            <a
              href="https://github.com/ALFA117/Nexus-Latam"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm"
            >
              <GithubMark />
              Ver el código en GitHub
            </a>
          </div>

          <nav aria-label="Secciones">
            <p className="eyebrow mb-4">Protocolo</p>
            <ul className="space-y-1">
              {LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex min-h-[36px] items-center text-[15px] text-[#A3ABB8] hover:text-[#E8EAEE] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow mb-4">Estado</p>
            <dl className="divide-y divide-[#232934] border-y border-[#232934]">
              {CHAIN.map((r) => (
                <div key={r.l} className="flex justify-between items-center py-2.5 gap-4">
                  <dt className="text-sm text-[#A3ABB8]">{r.l}</dt>
                  <dd className={`text-sm font-mono ${r.warn ? 'text-[#D9A957]' : 'text-[#E8EAEE]'}`}>{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="border-t border-[#232934] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[#A3ABB8] text-sm">© 2026 Nexus LATAM · ETH México · Licencia MIT</p>
          <p className="text-[#A3ABB8] text-sm">Arbitrum · Claude · Bitso</p>
        </div>
      </div>
    </footer>
  );
}
