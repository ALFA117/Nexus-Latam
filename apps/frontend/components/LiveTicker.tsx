'use client';

import { DemoBadge } from './DemoBadge';

const TICKERS = [
  { label: 'MXN/USDC', value: '17.3241', change: '+0.12%', up: true },
  { label: 'BRL/USDC', value: '5.1890',  change: '-0.08%', up: false },
  { label: 'ARS/USDC', value: '892.50',  change: '+1.43%', up: true },
  { label: 'COP/USDC', value: '4120.00', change: '+0.31%', up: true },
  { label: 'CLP/USDC', value: '968.40',  change: '-0.22%', up: false },
  { label: 'PEN/USDC', value: '3.7850',  change: '+0.05%', up: true },
  { label: 'ARB/USDC', value: '0.8412',  change: '+2.14%', up: true },
  { label: 'ETH/USDC', value: '3,421.00','change': '+1.87%', up: true },
  { label: 'Volumen 24h', value: '$1.24M', change: 'USDC', up: true },
  { label: 'Liquidaciones', value: '48', change: 'hoy', up: true },
  { label: 'Tiempo prom.', value: '58s',  change: '', up: true },
  { label: 'APY', value: '4.2%', change: 'Aave V3', up: true },
];

export function LiveTicker() {
  const doubled = [...TICKERS, ...TICKERS];

  return (
    <div className="w-full bg-[#0E1116] border-b border-[#232934] flex items-stretch">
      <div className="shrink-0 flex items-center px-4 sm:px-6 border-r border-[#232934] bg-[#0E1116] relative z-10">
        <DemoBadge label="Cotizaciones de ejemplo" />
      </div>
      <div className="overflow-hidden flex-1 py-3 relative" aria-hidden="true">
        <div className="flex ticker-track whitespace-nowrap" style={{ width: 'max-content' }}>
          {doubled.map((t, i) => (
            <div key={i} className="flex items-center gap-2 px-5 border-r border-[#232934] shrink-0">
              <span className="text-[#A3ABB8] font-mono text-xs">{t.label}</span>
              <span className="font-mono text-sm text-[#E8EAEE]">{t.value}</span>
              <span className="text-xs font-mono" style={{ color: t.up ? '#4CB98A' : '#E06A6F' }}>{t.change}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
