'use client';

import { useState, useEffect } from 'react';
import { useNexusAPI }                       from '../../hooks/useNexusAPI';
import { Navbar }                            from '../../components/Navbar';
import { TradeCreator }                      from '../../components/TradeCreator';
import { AgentStatusPanel }                  from '../../components/AgentStatusPanel';
import { TradeCardSkeleton, KPICardSkeleton } from '../../components/Skeleton';
import { DemoBadge }                         from '../../components/DemoBadge';
import Link                                  from 'next/link';
import { Icon } from '../../components/Icon';

const STATE_LABELS: Record<string, string> = {
  ALL:       'Todas',
  PENDING:   'Pendiente',
  FUNDED:    'Fondeado',
  DELIVERED: 'Entregado',
  SETTLED:   'Liquidado',
  DISPUTED:  'Disputa',
};

const MOCK_TRADES = [
  { id: 'NEXUS-8821', state: 'SETTLED',   amount: '$25,000', buyer: '0x1a2b...', seller: '0xcd34...', country: 'MX', rail: 'SPEI', time: '58s',  nft: '#8821' },
  { id: 'NEXUS-8820', state: 'FUNDED',    amount: '$12,500', buyer: '0xef56...', seller: '0x78ab...', country: 'BR', rail: 'PIX',  time: '—',    nft: '#8820' },
  { id: 'NEXUS-8819', state: 'PENDING',   amount: '$8,000',  buyer: '0xcd12...', seller: '0x34ef...', country: 'CO', rail: 'PSE',  time: '—',    nft: '#8819' },
  { id: 'NEXUS-8818', state: 'SETTLED',   amount: '$50,000', buyer: '0xab89...', seller: '0xcd67...', country: 'AR', rail: 'CVU',  time: '52s',   nft: '#8818' },
  { id: 'NEXUS-8817', state: 'DISPUTED',  amount: '$3,200',  buyer: '0x90ef...', seller: '0x12ab...', country: 'PE', rail: 'CCI',  time: '—',    nft: '#8817' },
  { id: 'NEXUS-8816', state: 'DELIVERED', amount: '$18,750', buyer: '0xbc23...', seller: '0x45de...', country: 'CL', rail: 'TEF',  time: '—',    nft: '#8816' },
];

const STATE_TONE: Record<string, { fg: string; bg: string; bd: string }> = {
  PENDING:   { fg: '#D9A957', bg: 'rgba(217,169,87,0.10)',  bd: 'rgba(217,169,87,0.35)' },
  FUNDED:    { fg: '#C7D1FD', bg: 'rgba(110,142,251,0.10)', bd: 'rgba(110,142,251,0.35)' },
  DELIVERED: { fg: '#C7D1FD', bg: 'rgba(110,142,251,0.10)', bd: 'rgba(110,142,251,0.35)' },
  SETTLED:   { fg: '#4CB98A', bg: 'rgba(76,185,138,0.10)',  bd: 'rgba(76,185,138,0.35)' },
  DISPUTED:  { fg: '#E06A6F', bg: 'rgba(224,106,111,0.10)', bd: 'rgba(224,106,111,0.35)' },
};

function StateChip({ state }: { state: string }) {
  const t = STATE_TONE[state] ?? { fg: '#A3ABB8', bg: 'transparent', bd: '#323A47' };
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs whitespace-nowrap"
      style={{ color: t.fg, background: t.bg, border: `1px solid ${t.bd}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: t.fg }} />
      {STATE_LABELS[state] ?? state}
    </span>
  );
}

const toNumber = (v: unknown) => Number(String(v ?? '').replace(/[^0-9.]/g, '')) || 0;
const usd = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });

export default function TradesPage() {
  const { loading, error, getTrades } = useNexusAPI();
  const [trades, setTrades]           = useState<unknown[]>([]);
  const [usingMock, setUsingMock]     = useState(false);
  const [filter, setFilter]           = useState<string>('ALL');
  const [search, setSearch]           = useState('');
  const [tab, setTab]                 = useState<'list' | 'new'>('list');

  useEffect(() => {
    getTrades({ page: 1, limit: 50 })
      .then(r => {
        const data = r.data ?? [];
        setTrades(data);
        setUsingMock(data.length === 0);
      })
      .catch(() => {
        setTrades([]);
        setUsingMock(true);
      });
  }, []);

  const displayTrades = (trades.length > 0 ? trades : MOCK_TRADES) as typeof MOCK_TRADES;
  const filtered = displayTrades.filter(t => {
    const matchState   = filter === 'ALL' || t.state === filter;
    const q            = search.toLowerCase();
    const matchSearch  = !q || t.id.toLowerCase().includes(q) || t.buyer.toLowerCase().includes(q) || t.seller.toLowerCase().includes(q) || t.country.toLowerCase().includes(q);
    return matchState && matchSearch;
  });

  /* Summary derived from the rows on screen — no invented totals. */
  const summary = [
    { label: 'Operaciones',   value: String(displayTrades.length) },
    { label: 'Monto total',   value: usd(displayTrades.reduce((s, t) => s + toNumber(t.amount), 0)), unit: 'USDC' },
    { label: 'Liquidadas',    value: String(displayTrades.filter(t => t.state === 'SETTLED').length) },
    { label: 'En disputa',    value: String(displayTrades.filter(t => t.state === 'DISPUTED').length) },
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
          <div className="flex flex-wrap items-end justify-between gap-6 mt-2">
            <div className="max-w-2xl">
              <div className="mb-4">
                <DemoBadge label={usingMock ? 'Datos de ejemplo · sin backend' : 'Demo · Arbitrum Sepolia'} />
              </div>
              <h1 className="font-display text-[34px] sm:text-[44px] text-[#E8EAEE]">
                Centro de operaciones
              </h1>
              <p className="text-[#A3ABB8] text-base mt-3 leading-relaxed">
                Cartas de crédito B2B entre países de Latinoamérica: estado, monto, riel de pago y documento on-chain de cada operación.
              </p>
            </div>
            <button onClick={() => setTab('new')} className="btn-primary">
              <Icon name="plus" size={16} />
              Nueva operación
            </button>
          </div>
        </header>

        {/* Summary of the sample */}
        <section aria-labelledby="resumen" className="py-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 id="resumen" className="text-sm font-medium text-[#E8EAEE]">Resumen de la muestra</h2>
            <span className="text-xs text-[#A3ABB8]">Calculado sobre las operaciones listadas abajo</span>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)}
            </div>
          ) : (
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#232934] border border-[#232934] rounded-[10px] overflow-hidden">
              {summary.map(k => (
                <div key={k.label} className="bg-[#14181E] px-4 sm:px-5 py-4 flex flex-col-reverse">
                  <dt className="text-sm text-[#A3ABB8] mt-1">{k.label}</dt>
                  <dd className="font-mono text-xl sm:text-2xl text-[#E8EAEE]">
                    {k.value}
                    {k.unit && <span className="text-xs text-[#A3ABB8] ml-1.5">{k.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* Tabs */}
        <div role="tablist" className="flex gap-6 mb-6 border-b border-[#232934]">
          {(['list', 'new'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`min-h-[44px] text-[15px] transition-colors border-b-2 -mb-px ${
                tab === t
                  ? 'text-[#E8EAEE] border-[#6E8EFB]'
                  : 'text-[#A3ABB8] border-transparent hover:text-[#E8EAEE]'
              }`}
            >
              {t === 'list' ? 'Operaciones' : 'Nueva operación'}
            </button>
          ))}
        </div>

        {/* Tab: List */}
        {tab === 'list' && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 pb-16">
            <div className="min-w-0">
              {/* Search + filters */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                <label className="relative flex-1">
                  <span className="sr-only">Buscar operaciones</span>
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A3ABB8]">
                    <Icon name="search" size={16} />
                  </span>
                  <input
                    type="text"
                    placeholder="Buscar por ID, wallet o país"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full min-h-[44px] bg-[#14181E] border border-[#232934] focus:border-[#6E8EFB] rounded-lg pl-10 pr-10 text-base sm:text-sm text-[#E8EAEE] placeholder:text-[#A3ABB8]/80 focus:outline-none transition-colors"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#A3ABB8] hover:text-[#E8EAEE]"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  )}
                </label>
                <span className="text-sm text-[#A3ABB8] shrink-0">
                  <span className="font-mono text-[#E8EAEE]">{filtered.length}</span> de <span className="font-mono">{displayTrades.length}</span> operaciones
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="Filtrar por estado">
                {Object.keys(STATE_LABELS).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    aria-pressed={filter === f}
                    className={`min-h-[44px] px-3.5 rounded-md text-sm border transition-colors ${
                      filter === f
                        ? 'border-[#6E8EFB] bg-[#6E8EFB]/10 text-[#E8EAEE]'
                        : 'border-[#232934] text-[#A3ABB8] hover:border-[#323A47] hover:text-[#E8EAEE]'
                    }`}
                  >
                    {STATE_LABELS[f]}
                  </button>
                ))}
              </div>

              {!loading && usingMock && (
                <p className="flex items-start gap-2 text-sm text-[#A3ABB8] mb-4">
                  <span className="text-[#D9A957] mt-0.5 shrink-0"><Icon name="alert" size={16} /></span>
                  La API de operaciones no está desplegada en esta demo, así que se muestran operaciones de ejemplo.
                </p>
              )}

              {error && !usingMock && (
                <div role="alert" className="border border-[#E06A6F55] bg-[#E06A6F10] rounded-lg p-4 mb-4 text-[#E06A6F] text-sm">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => <TradeCardSkeleton key={i} />)}
                </div>
              ) : filtered.length > 0 ? (
                <div className="panel overflow-hidden">
                  {/* Header row — desktop */}
                  <div className="hidden md:grid grid-cols-[1.3fr_1.2fr_1fr_1fr_0.8fr_0.6fr] gap-4 px-5 py-3 text-xs text-[#A3ABB8] border-b border-[#232934] bg-[#101318]">
                    <span>ID</span>
                    <span>Estado</span>
                    <span className="text-right">Monto</span>
                    <span>País · riel</span>
                    <span>LC-NFT</span>
                    <span className="text-right">Tiempo</span>
                  </div>
                  <ul className="divide-y divide-[#232934]">
                    {filtered.map((trade) => (
                      <li key={trade.id}>
                        <Link
                          href={`/trades/${trade.id}`}
                          className="block px-4 md:px-5 py-3.5 hover:bg-[#1B2029] transition-colors"
                        >
                          {/* Desktop */}
                          <div className="hidden md:grid grid-cols-[1.3fr_1.2fr_1fr_1fr_0.8fr_0.6fr] gap-4 items-center text-sm">
                            <span className="font-mono text-[#E8EAEE] truncate">{trade.id}</span>
                            <span><StateChip state={trade.state} /></span>
                            <span className="font-mono text-[#E8EAEE] text-right">{trade.amount}</span>
                            <span className="text-[#A3ABB8]">{trade.country} · {trade.rail}</span>
                            <span className="font-mono text-[#A3ABB8]">{trade.nft}</span>
                            <span className="font-mono text-right text-[#A3ABB8]">{trade.time}</span>
                          </div>
                          {/* Mobile */}
                          <div className="md:hidden">
                            <div className="flex items-center justify-between gap-3 mb-1.5">
                              <span className="font-mono text-sm text-[#E8EAEE]">{trade.id}</span>
                              <StateChip state={trade.state} />
                            </div>
                            <div className="flex items-center justify-between gap-3 text-sm">
                              <span className="font-mono text-[#E8EAEE]">{trade.amount}</span>
                              <span className="text-[#A3ABB8]">{trade.country} · {trade.rail} · <span className="font-mono">{trade.time}</span></span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="panel text-center py-16 px-6">
                  <p className="font-display text-2xl text-[#E8EAEE] mb-2">Sin resultados</p>
                  <p className="text-[#A3ABB8] text-sm mb-6">Ninguna operación coincide con la búsqueda o el filtro.</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button onClick={() => { setSearch(''); setFilter('ALL'); }} className="btn-secondary">
                      Limpiar filtros
                    </button>
                    <button onClick={() => setTab('new')} className="btn-primary">
                      Nueva operación
                    </button>
                  </div>
                </div>
              )}
            </div>

            <aside className="min-w-0">
              <AgentStatusPanel />
            </aside>
          </div>
        )}

        {/* Tab: New trade */}
        {tab === 'new' && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 pb-16">
            <div className="min-w-0">
              <TradeCreator />
            </div>
            <aside className="min-w-0">
              <AgentStatusPanel />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
