'use client';

import { useEffect, useState } from 'react';
import { useAgentEvents }      from '../hooks/useAgentEvents';
import { Glyph } from './Icon';

interface AgentStatus {
  name:     string;
  role:     string;
  status:   'IDLE' | 'RUNNING' | 'ERROR';
  lastOp:   string;
  opsCount: number;
  color:    string;
  icon:     string;
  load:     number;
}

const INITIAL: AgentStatus[] = [
  { name: 'NexusRouter',     role: 'Orquestador',    status: 'IDLE',    lastOp: 'Ruta MX→BR calculada',    opsCount: 48,  color: '#6E8EFB', icon: '⬡', load: 22 },
  { name: 'ComplianceAgent', role: 'KYC / AML',      status: 'RUNNING', lastOp: 'Verificando RFC...',       opsCount: 143, color: '#A7B0C0', icon: '◈', load: 78 },
  { name: 'TradeAgent',      role: 'Cartas de crédito', status: 'IDLE',    lastOp: 'LC-NFT #8821 acuñado',    opsCount: 92,  color: '#D9A957', icon: '◆', load: 35 },
  { name: 'YieldAgent',      role: 'Aave V3 DeFi',   status: 'RUNNING', lastOp: 'Rebalanceando posición', opsCount: 206, color: '#4CB98A', icon: '⬡', load: 61 },
  { name: 'AuditAgent',      role: 'Auditoría',      status: 'IDLE',    lastOp: 'Bundle #42 sellado',       opsCount: 42,  color: '#C98D6B', icon: '◉', load: 14 },
];

const OPS_MESSAGES: Record<string, string[]> = {
  NexusRouter:     ['Ruta MX→BR calculada', 'Enrutando PSE→USDC', 'Queue: 3 ops pendientes', 'SLA < 60s OK'],
  ComplianceAgent: ['Verificando RFC...', 'Score 891 · verificado', 'KYC BR completado', 'OFAC check OK'],
  TradeAgent:      ['LC-NFT #8821 acuñado', 'Escrow 0x1a2b fondado', 'Subasta LC activa', 'Settlement iniciado'],
  YieldAgent:      ['Rebalanceando posición', 'APY: 4.2% Aave V3', 'Yield distribuido: +$312', 'TVL: $842K'],
  AuditAgent:      ['Bundle #42 sellado', 'Merkle root generado', '500 txs procesadas', 'NFT IPFS pinned'],
};

interface LiveEvent {
  id:    string;
  color: string;
  agent: string;
  msg:   string;
  ts:    string;
}

const ALL_EVENTS = [
  { agent: 'NexusRouter',     color: '#6E8EFB', msg: 'LC $8,200 MX→CO enrutado vía PSE' },
  { agent: 'ComplianceAgent', color: '#A7B0C0', msg: 'KYC score 912 · premium · acuñado NC-91234' },
  { agent: 'TradeAgent',      color: '#D9A957', msg: 'Escrow 0xf3a1... fondado · 15,000 USDC' },
  { agent: 'YieldAgent',      color: '#4CB98A', msg: 'APY 4.2% activo · $15,000 en Aave V3' },
  { agent: 'AuditAgent',      color: '#C98D6B', msg: 'Bundle #42: 499/500 txs · casi lleno' },
  { agent: 'TradeAgent',      color: '#D9A957', msg: 'LC-NFT #8822 acuñado · mercado secundario' },
  { agent: 'NexusRouter',     color: '#6E8EFB', msg: 'Liquidada en 54 s · $8,200 vía PSE liquidado' },
  { agent: 'ComplianceAgent', color: '#A7B0C0', msg: 'OFAC check OK · 0 coincidencias' },
  { agent: 'YieldAgent',      color: '#4CB98A', msg: '+$87 USDC distribuido al seller 0x1a2b...' },
  { agent: 'AuditAgent',      color: '#C98D6B', msg: 'Bundle #42 sellado · Merkle 0xabc123...' },
];

function nowTs() {
  return new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

const AGENT_COLOR: Record<string, string> = {
  NexusRouter:     '#6E8EFB',
  ComplianceAgent: '#A7B0C0',
  TradeAgent:      '#D9A957',
  YieldAgent:      '#4CB98A',
  AuditAgent:      '#C98D6B',
};

export function AgentStatusPanel() {
  const [agents, setAgents]     = useState(INITIAL);
  const [, setTick]             = useState(0);
  const [feed, setFeed]         = useState<LiveEvent[]>(() =>
    ALL_EVENTS.slice(0, 4).map((e, i) => ({ ...e, id: `init-${i}`, ts: nowTs() }))
  );

  // Real SSE events — merged with mock feed when connected
  const { events: sseEvents, connected: sseConnected } = useAgentEvents(10);

  useEffect(() => {
    if (!sseEvents.length) return;
    const latest = sseEvents[0];
    const color  = AGENT_COLOR[latest.agent] ?? '#6E8EFB';
    setFeed(prev => [
      { agent: latest.agent, color, msg: latest.message, id: String(latest.ts), ts: nowTs() },
      ...prev.slice(0, 6),
    ]);
    // Update agent status if the SSE event references a known agent
    if (latest.agent in AGENT_COLOR) {
      setAgents(prev => prev.map(a =>
        a.name === latest.agent
          ? { ...a, status: latest.type === 'error' ? 'ERROR' : latest.type === 'start' ? 'RUNNING' : a.status, lastOp: latest.message }
          : a
      ));
    }
  }, [sseEvents]);

  useEffect(() => {
    const iv = setInterval(() => {
      setTick(t => t + 1);
      setAgents(prev => prev.map(a => {
        const msgs    = OPS_MESSAGES[a.name];
        const running = a.status === 'RUNNING';
        return {
          ...a,
          opsCount: running ? a.opsCount + 1 : a.opsCount,
          load:     Math.max(5, Math.min(95, a.load + (Math.random() - 0.48) * 8)),
          lastOp:   running ? msgs[Math.floor(Math.random() * msgs.length)] : a.lastOp,
        };
      }));

      // Only add mock events if SSE is not connected
      if (!sseConnected) {
        const ev = ALL_EVENTS[Math.floor(Math.random() * ALL_EVENTS.length)];
        setFeed(prev => [
          { ...ev, id: Math.random().toString(36).slice(2), ts: nowTs() },
          ...prev.slice(0, 6),
        ]);
      }
    }, 2800);
    return () => clearInterval(iv);
  }, [sseConnected]);

  const STATUS_LABEL: Record<AgentStatus['status'], string> = {
    IDLE: 'En espera', RUNNING: 'Procesando', ERROR: 'Error',
  };
  const STATUS_TONE: Record<AgentStatus['status'], string> = {
    IDLE: '#A3ABB8', RUNNING: '#6E8EFB', ERROR: '#E06A6F',
  };

  return (
    <div className="panel">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-[#232934]">
        <h2 className="text-sm font-medium text-[#E8EAEE]">Agentes</h2>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#D9A957]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D9A957]" />
          {sseConnected ? 'Conectado · SSE' : 'Simulación local'}
        </span>
      </div>

      {/* Agent rows */}
      <ul className="divide-y divide-[#232934]">
        {agents.map((a) => (
          <li key={a.name} className="px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-md border border-[#323A47] bg-[#1B2029] flex items-center justify-center text-[#A3ABB8] shrink-0">
                  <Glyph g={a.icon} size={14} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-[#E8EAEE] truncate">{a.name}</p>
                  <p className="text-xs text-[#A3ABB8] truncate">{a.role}</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs" style={{ color: STATUS_TONE[a.status] }}>{STATUS_LABEL[a.status]}</p>
                <p className="font-mono text-xs text-[#A3ABB8]">{a.opsCount} ops</p>
              </div>
            </div>
            <div className="h-1 bg-[#1B2029] rounded-full overflow-hidden mt-2.5">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${a.load}%`, background: a.load > 80 ? '#D9A957' : '#4A5466' }}
              />
            </div>
            <p className="text-xs text-[#A3ABB8] truncate mt-1.5">{a.lastOp}</p>
          </li>
        ))}
      </ul>

      {/* Activity feed */}
      <div className="border-t border-[#232934] px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-medium text-[#E8EAEE]">Actividad reciente</h3>
          <span className="text-xs text-[#A3ABB8]">simulada</span>
        </div>
        <ol className="space-y-1.5 max-h-[150px] overflow-hidden">
          {feed.slice(0, 5).map((e, i) => (
            <li
              key={e.id}
              className="flex gap-2 text-xs transition-opacity duration-500 min-w-0"
              style={{ opacity: 1 - i * 0.15 }}
            >
              <span className="shrink-0 font-mono text-[#A3ABB8]">{e.ts}</span>
              <span className="shrink-0 text-[#E8EAEE]">
                {e.agent.replace('Agent', '').replace('Nexus', '')}
              </span>
              <span className="text-[#A3ABB8] truncate">{e.msg}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
