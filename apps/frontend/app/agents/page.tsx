'use client';

import { useState, useEffect, useRef } from 'react';
import { Navbar }   from '../../components/Navbar';
import { FadeIn, ScaleIn } from '../../components/FadeIn';
import Link         from 'next/link';
import { Glyph } from '../../components/Icon';

const AGENTS = [
  {
    id: 'router',
    name: 'Nexus Router',
    role: 'Orquestador Principal',
    color: '#6E8EFB',
    icon: '⬡',
    level: 99,
    model: 'claude-opus-4-7',
    thinking: 'adaptive',
    description:
      'Punto de entrada único del protocolo. Clasifica cada solicitud entrante, decide qué agentes activar y en qué orden, y gestiona la cola de prioridad de operaciones en tiempo real.',
    tools: [
      { name: 'classify_request',  desc: 'Clasifica tipo de operación (LC, pago, consulta KYC)' },
      { name: 'route_to_agent',    desc: 'Despacha al agente especializado correcto' },
      { name: 'check_sla',         desc: 'Verifica SLA < 60s en cada paso' },
      { name: 'priority_queue',    desc: 'Gestiona la cola de operaciones por urgencia' },
    ],
    metrics: { processed: '48,291', uptime: '99.97%', latency: '12ms', errors: '0.03%' },
    prompt: `Eres NexusRouter, el orquestador central de NEXUS LATAM.
Tu misión: clasificar solicitudes B2B y coordinar los agentes especializados
para liquidar operaciones en < 60 segundos. Siempre verifica compliance primero.`,
    skills: ['Routing', 'Load Balancing', 'Orchestration', 'Priority Queue'],
    connects: ['ComplianceAgent', 'TradeAgent', 'YieldAgent', 'AuditAgent'],
    caching: '$0.30/1M tokens',
    xp: 92,
  },
  {
    id: 'compliance',
    name: 'Compliance Agent',
    role: 'Verificación KYC/AML',
    color: '#A7B0C0',
    icon: '◈',
    level: 87,
    model: 'claude-opus-4-7',
    thinking: 'adaptive',
    description:
      'Ejecuta KYC/AML completo vía Bitso Business API con HMAC-SHA256. Valida contra listas OFAC, SAT y DIAN. Acuña un ComplianceNFT en Arbitrum con score (0-1000), tier y vigencia.',
    tools: [
      { name: 'bitso_kyc_verify',  desc: 'POST /v3/kyc/verify con HMAC-SHA256 auth' },
      { name: 'ofac_check',        desc: 'Cruza contra lista OFAC/SAT/DIAN en tiempo real' },
      { name: 'mint_compliance_nft', desc: 'rare mint --contract 0x... con atributos on-chain' },
      { name: 'score_risk',        desc: 'Calcula risk score 0-1000 con modelo propietario' },
    ],
    metrics: { verified: '12,441', nfts: '12,441', accuracy: '99.2%', avg_score: '847' },
    prompt: `Eres ComplianceAgent de NEXUS LATAM.
Tu misión: verificar KYC/AML de compradores y vendedores usando Bitso Business API.
Si el score >= 700: acuña ComplianceNFT VERIFIED. Si < 500: rechaza la operación.
FATF compliance obligatorio en cada transacción.`,
    skills: ['KYC/AML', 'NFT Minting', 'Risk Scoring', 'FATF Compliance'],
    connects: ['NexusRouter', 'TradeAgent'],
    caching: '$0.30/1M tokens',
    xp: 78,
  },
  {
    id: 'trade',
    name: 'Trade Agent',
    role: 'Cartas de crédito',
    color: '#D9A957',
    icon: '◆',
    level: 94,
    model: 'claude-opus-4-7',
    thinking: 'adaptive',
    description:
      'Emite cartas de crédito programables como NFTs (LC-NFTs) transferibles. Gestiona el escrow on-chain en TradeEscrow.sol (Rust/Stylus) y liquida cuando se confirma la entrega del bien.',
    tools: [
      { name: 'create_escrow',     desc: 'TradeEscrow::create_trade() en Arbitrum Stylus' },
      { name: 'mint_lc_nft',       desc: 'Acuña LC-NFT con monto, ruta y condiciones' },
      { name: 'confirm_delivery',  desc: 'Verifica entrega y libera fondos del escrow' },
      { name: 'bitso_fx_quote',    desc: 'Obtiene cotización FX USDC→FIAT vía Bitso' },
    ],
    metrics: { volume: '$1.2M', lcs: '891', settled: '99.1%', avg_time: '58s' },
    prompt: `Eres TradeAgent de NEXUS LATAM.
Tu misión: emitir cartas de crédito programables y gestionar escrow on-chain.
Verifica compliance ANTES de crear cualquier escrow. El LC-NFT es transferible
en mercado secundario. Settlement automático al confirmar entrega.`,
    skills: ['Letter of Credit', 'Escrow Mgmt', 'LC-NFT Mint', 'Settlement'],
    connects: ['NexusRouter', 'ComplianceAgent', 'YieldAgent'],
    caching: '$0.30/1M tokens',
    xp: 88,
  },
  {
    id: 'yield',
    name: 'Yield Agent',
    role: 'Optimización de Rendimiento',
    color: '#4CB98A',
    icon: '⬡',
    level: 78,
    model: 'claude-opus-4-7',
    thinking: 'adaptive',
    description:
      'Deposita los fondos en escrow en Aave V3 vía NexusVault.sol mientras dura la operación. Distribuye automáticamente el yield al seller (80%) y al protocolo (20%) en el momento del settlement.',
    tools: [
      { name: 'vault_deposit',     desc: 'NexusVault::deposit(amount, asset=USDC) en Aave V3' },
      { name: 'get_apy',           desc: 'Consulta APY actual de Aave V3 USDC pool' },
      { name: 'calculate_yield',   desc: 'Calcula yield acumulado por posición' },
      { name: 'distribute_yield',  desc: 'Split 80/20 seller/protocolo al settlement' },
    ],
    metrics: { tvl: '$842K', apy: '4.2%', earned: '$32,104', positions: '4 activas' },
    prompt: `Eres YieldAgent de NEXUS LATAM.
Tu misión: maximizar el rendimiento de los fondos en escrow vía Aave V3.
Deposita USDC inmediatamente al crear el escrow. Al settlement, calcula el yield
exacto y distribúyelo: 80% al seller, 20% al protocolo. APY target: > 3.5%.`,
    skills: ['Aave V3', 'Yield Farming', 'Auto-compound', 'Risk Mgmt'],
    connects: ['TradeAgent', 'NexusRouter'],
    caching: '$0.30/1M tokens',
    xp: 65,
  },
  {
    id: 'audit',
    name: 'Audit Agent',
    role: 'Trazabilidad & Reportes',
    color: '#C98D6B',
    icon: '◉',
    level: 85,
    model: 'claude-opus-4-7',
    thinking: 'adaptive',
    description:
      'Genera bundles de auditoría con árbol Merkle SHA-256 por cada 500 transacciones. Acuña un Audit-NFT en Arbitrum con hash inmutable y lo pina en IPFS para trazabilidad permanente.',
    tools: [
      { name: 'build_merkle_tree', desc: 'Construye árbol Merkle de 500 transacciones' },
      { name: 'mint_audit_nft',    desc: 'Acuña Audit-NFT con merkle_root + metadata IPFS' },
      { name: 'pin_ipfs',          desc: 'Pina metadata del bundle en IPFS' },
      { name: 'generate_report',   desc: 'Genera reporte PDF de auditoría descargable' },
    ],
    metrics: { bundles: '5', transactions: '2,312', volume: '$4.82M', uptime: '100%' },
    prompt: `Eres AuditAgent de NEXUS LATAM.
Tu misión: mantener trazabilidad inmutable de TODAS las operaciones.
Cada 500 transacciones: construye Merkle tree, acuña Audit-NFT, pina en IPFS.
Los datos de auditoría son permanentes e inalterables en Arbitrum.`,
    skills: ['Merkle Tree', 'Audit NFT', 'Batch Reports', 'Compliance Logs'],
    connects: ['NexusRouter'],
    caching: '$0.30/1M tokens',
    xp: 71,
  },
];

const FLOW_STEPS = [
  { agent: 'NexusRouter',     color: '#6E8EFB', action: 'Clasifica solicitud y verifica SLA' },
  { agent: 'ComplianceAgent', color: '#A7B0C0', action: 'KYC/AML → acuña ComplianceNFT' },
  { agent: 'NexusRouter',     color: '#6E8EFB', action: 'Calcula ruta óptima FIAT→USDC' },
  { agent: 'TradeAgent',      color: '#D9A957', action: 'Crea escrow + acuña LC-NFT' },
  { agent: 'YieldAgent',      color: '#4CB98A', action: 'Deposita USDC en Aave V3' },
  { agent: 'TradeAgent',      color: '#D9A957', action: 'Confirma entrega → settlement' },
  { agent: 'YieldAgent',      color: '#4CB98A', action: 'Distribuye yield 80/20' },
  { agent: 'AuditAgent',      color: '#C98D6B', action: 'Acuña Audit-NFT + Merkle root' },
];

const METRIC_LABEL: Record<string, string> = {
  processed: 'Procesadas', uptime: 'Disponibilidad', latency: 'Latencia', errors: 'Errores',
  verified: 'Verificados', nfts: 'NFTs', accuracy: 'Precisión', avg_score: 'Score promedio',
  volume: 'Volumen', lcs: 'Cartas emitidas', settled: 'Liquidadas', avg_time: 'Tiempo promedio',
  tvl: 'TVL', apy: 'APY', earned: 'Rendimiento', positions: 'Posiciones',
  bundles: 'Lotes', transactions: 'Transacciones',
};

export default function AgentsPage() {
  const [selected, setSelected] = useState<string>('router');
  const agent = AGENTS.find(a => a.id === selected)!;

  return (
    <div className="min-h-screen bg-[#0B0D11] text-white">
      <Navbar />

      <div className="page-inner px-4 sm:px-6 max-w-[1328px] mx-auto pb-16">
        {/* Header */}
        <div className="py-8 border-b border-[#A7B0C020]">
          <Link href="/" className="text-white/30 text-xs hover:text-[#A7B0C0] transition-colors">
            ← Inicio
          </Link>
          <FadeIn>
          <div className="flex flex-wrap items-end justify-between gap-3 mt-2">
            <div>
              <h1 className="font-display text-[34px] sm:text-[44px] text-[#E8EAEE]">
                Capa de agentes
              </h1>
              <p className="text-white/40 text-xs mt-1">
                5 agentes autónomos · Claude Opus 4.7 · Adaptive Thinking · Prompt Caching
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="font-semibold tabular-nums text-lg text-[#E8EAEE]">5</p>
                <p className="text-white/30 text-xs">Agentes</p>
              </div>
              <div className="text-center">
                <p className="font-semibold tabular-nums text-lg text-[#E8EAEE]">Opus 4.7</p>
                <p className="text-white/30 text-xs">Modelo</p>
              </div>
              <div className="text-center">
                <p className="font-semibold tabular-nums text-lg text-[#E8EAEE]">$0.30</p>
                <p className="text-white/30 text-xs">/1M tokens cache</p>
              </div>
            </div>
          </div>
          </FadeIn>
        </div>

        {/* Agent selector tabs */}
        <div className="flex gap-1 overflow-x-auto scroll-x py-4 border-b border-[#ffffff08]">
          {AGENTS.map(a => (
            <button
              key={a.id}
              onClick={() => setSelected(a.id)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold tabular-nums tracking-wide whitespace-nowrap transition-all shrink-0"
              style={{
                background:  selected === a.id ? 'rgba(110,142,251,0.10)' : 'transparent',
                color:       selected === a.id ? '#E8EAEE' : '#A3ABB8',
                border:      `1px solid ${selected === a.id ? '#6E8EFB' : '#232934'}`,
              }}
            >
              <span><Glyph g={a.icon} /></span>
              <span className="hidden sm:inline">{a.name}</span>
              <span className="sm:hidden">
                {a.name.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>

        {/* Agent detail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Left: main info */}
          <div className="lg:col-span-2 space-y-4">
            {/* Agent card header */}
            <div
              className="surface rounded-[10px] p-6"
              style={{ borderColor: '#232934', boxShadow: 'none' }}
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl shrink-0"
                  style={{ background: '#1B2029', border: '1px solid #323A47', color: '#E8EAEE' }}
                >
                  <Glyph g={agent.icon} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h2 className="font-display text-2xl" style={{ color: '#E8EAEE' }}>
                      {agent.name}
                    </h2>
                    <span className="flex items-center gap-1.5 text-xs text-[#D9A957]">
                      <span className="status-dot status-warning" />
                      Simulado
                    </span>
                  </div>
                  <p className="text-white/50 text-xs mb-2">
                    {agent.role}
                  </p>
                  <p className="text-white/60 text-sm leading-relaxed">{agent.description}</p>
                </div>
              </div>
                          </div>

            {/* Tools */}
            <div className="surface rounded-[10px] p-5" style={{ borderColor: '#232934' }}>
              <p className="font-semibold tabular-nums text-xs mb-4" style={{ color: '#E8EAEE' }}>
                Herramientas (Tool Use)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {agent.tools.map(tool => (
                  <div
                    key={tool.name}
                    className="rounded-lg p-3"
                    style={{ background: '#1B2029', border: '1px solid #323A47' }}
                  >
                    <p className="font-mono text-xs font-bold mb-1" style={{ color: '#E8EAEE' }}>
                      {tool.name}()
                    </p>
                    <p className="text-white/40 text-xs leading-relaxed">{tool.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* System prompt preview */}
            <div className="terminal rounded-lg overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#6E8EFB12]">
                <span className="text-[#A3ABB8] text-xs font-mono">system_prompt.txt</span>
                <span
                  className="ml-auto text-xs font-mono rounded-md px-2 py-0.5"
                  style={{ color: '#E8EAEE', background: '#1B2029', border: '1px solid #323A47' }}
                >
                  {agent.model}
                </span>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed whitespace-pre-wrap"
                style={{ color: '#E8EAEE' }}>
                {agent.prompt}
              </pre>
            </div>
          </div>

          {/* Right: metrics + config */}
          <div className="space-y-4">
            {/* Metrics */}
            <div className="surface rounded-[10px] p-4" style={{ borderColor: '#232934' }}>
              <p className="font-semibold tabular-nums text-xs mb-4 text-white/40">
                Métricas ilustrativas · no medidas
              </p>
              <div className="space-y-3">
                {Object.entries(agent.metrics).map(([k, v]) => (
                  <div key={k} className="flex justify-between items-center">
                    <span className="text-[#A3ABB8] text-sm">{METRIC_LABEL[k] ?? k}</span>
                    <span className="font-semibold tabular-nums text-sm" style={{ color: '#E8EAEE' }}>
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Config */}
            <div className="surface rounded-[10px] p-4" style={{ borderColor: '#232934' }}>
              <p className="font-semibold tabular-nums text-xs mb-4 text-white/40">
                Configuración Claude
              </p>
              <div className="space-y-2.5 text-xs font-mono">
                {[
                  { k: 'model',    v: agent.model },
                  { k: 'thinking', v: agent.thinking },
                  { k: 'caching',  v: agent.caching },
                  { k: 'effort',   v: 'xhigh' },
                  { k: 'stream',   v: 'true (SSE)' },
                ].map(({ k, v }) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-white/30">{k}:</span>
                    <span style={{ color: '#E8EAEE' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div className="surface rounded-[10px] p-4" style={{ borderColor: '#232934' }}>
              <p className="font-semibold tabular-nums text-xs mb-3 text-white/40">
                Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {agent.skills.map(sk => (
                  <span
                    key={sk}
                    className="rounded-md text-xs font-mono px-2.5 py-1"
                    style={{ color: '#E8EAEE', background: '#1B2029', border: '1px solid #323A47' }}
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Connections */}
            <div className="surface rounded-[10px] p-4" style={{ borderColor: '#232934' }}>
              <p className="font-semibold tabular-nums text-xs mb-3 text-white/40">
                Se comunica con
              </p>
              <div className="space-y-1.5">
                {agent.connects.map(c => {
                  const connected = AGENTS.find(a => a.name === c);
                  return (
                    <div key={c} className="flex items-center gap-2 text-xs font-mono">
                      <span style={{ color: '#A3ABB8' }}>
                        <Glyph g={connected?.icon} />
                      </span>
                      <span className="text-white/55">{c}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Operation flow */}
        <div className="mt-10">
          <p className="font-semibold tabular-nums text-xs text-white/30 mb-4 text-center">
            Flujo de Orquestación · Operación Completa
          </p>
          <div className="surface rounded-[14px] p-5 border-[#6E8EFB12]">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {FLOW_STEPS.map((s, i) => (
                <div key={i} className="text-center">
                  <div
                    className="w-8 h-8 rounded-lg mx-auto mb-1.5 flex items-center justify-center text-xs font-semibold tabular-nums"
                    style={{ background: '#1B2029', border: '1px solid #323A47', color: '#E8EAEE' }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-xs font-semibold tabular-nums mb-1" style={{ color: '#E8EAEE' }}>
                    {s.agent.replace('Agent', '').replace('Nexus', 'NX')}
                  </p>
                  <p className="text-white/35 text-xs leading-tight">{s.action}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-[#6E8EFB10] flex flex-wrap items-center justify-center gap-6 text-center">
              <div>
                <p className="font-semibold tabular-nums text-lg text-[#E8EAEE]">&lt; 60s</p>
                <p className="text-white/30 text-xs">End-to-end</p>
              </div>
              <div>
                <p className="font-semibold tabular-nums text-lg text-[#E8EAEE]">Claude Opus 4.7</p>
                <p className="text-white/30 text-xs">Modelo base</p>
              </div>
              <div>
                <p className="font-semibold tabular-nums text-lg text-[#E8EAEE]">$0.30/1M</p>
                <p className="text-white/30 text-xs">Con prompt caching</p>
              </div>
              <div>
                <p className="font-semibold tabular-nums text-lg text-[#E8EAEE]">Adaptive</p>
                <p className="text-white/30 text-xs">Thinking mode</p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive query panel */}
        <AgentQueryPanel agent={agent} />

        {/* CTA */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          <Link href="/demo">
            <button className="btn-primary text-sm px-8 py-3">
              Ver la demo
            </button>
          </Link>
          <Link href="/trades">
            <button className="btn-secondary text-sm px-8 py-3">
              Centro de operaciones
            </button>
          </Link>
          <Link href="/pitch">
            <button className="text-white/40 hover:text-white/60 text-sm transition-colors border border-white/10 hover:border-white/20 px-6 py-3 rounded">
              Pitch
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ── Interactive Query Panel ──────────────────────────────────────── */
const SAMPLE_QUERIES: Record<string, string[]> = {
  router:     ['¿Cuántas operaciones están en cola ahora?', 'Ruta óptima para pago $50K MX→AR', '¿Qué agente maneja disputas?'],
  compliance: ['¿Cuál es el score mínimo para VERIFIED?', 'Verificar wallet 0x1a2b3c...', '¿Qué datos requiere el KYC?'],
  trade:      ['¿Cuánto cuesta crear un escrow?', 'Estado del LC-NFT #8821', '¿Qué ocurre si expira el plazo?'],
  yield:      ['¿Cuál es el APY actual en Aave V3?', 'Proyección de yield a 30 días por $25K', '¿Cuándo se distribuye el yield?'],
  audit:      ['¿Cuántas transacciones faltan para el Bundle #43?', '¿Cómo verificar el Merkle root?', 'Historial de auditoría de NEXUS-8821'],
};

const MOCK_RESPONSES: Record<string, string[]> = {
  router: [
    'Hay 3 operaciones en cola ahora. Prioridad: 2 FUNDED esperando confirm_delivery, 1 PENDING en compliance. ETA máximo: 58s.',
    'Ruta calculada: Arbitrum USDC → Bitso FX MX/AR → CVU BRL. Fee: 0.3% (30 bps). ETA estimado: <45s. Aprobado ✓',
    'Las disputas las maneja TradeAgent con asistencia del NexusOrchestrator. Se activa cuando confirm_delivery no llega antes del deadline.',
  ],
  compliance: [
    'Score mínimo para VERIFIED: 700/1000. Para PREMIUM se requiere ≥900 + due diligence avanzado. BASIC acepta 500-699 con límite $5K/op.',
    'Iniciando KYC para 0x1a2b3c... Verificando contra OFAC, SAT, DIAN. Procesando... Score: 891 · Tier: VERIFIED ✓ ComplianceNFT listo.',
    'KYC requiere: wallet address + empresa registrada + RFC/CNPJ/NIT según país + dirección fiscal. Todo on-chain con encriptación HMAC-SHA256.',
  ],
  trade: [
    'Crear un escrow cuesta 0.3% del monto (30 bps). Ejemplo: $25,000 USDC → fee $75 USDC. Gas en Arbitrum: ~$0.02. Total real: $75.02.',
    'LC-NFT #8821: SETTLED ✓ — $25,000 USDC liquidados en 58s vía SPEI. Yield generado: +$312 USDC. Audit: Bundle #42.',
    'Si el plazo expira sin confirm_delivery, el escrow entra en DISPUTED. TradeAgent notifica a ambas partes y escala al NexusOrchestrator.',
  ],
  yield: [
    'APY actual en Aave V3 Arbitrum pool USDC: 4.2%. Este dato se actualiza en tiempo real cada 15 minutos vía NexusVault.getAPY().',
    'Proyección para $25,000 USDC a 30 días al 4.2% APY: +$86.30 USDC. Split: $69.04 al seller (80%) + $17.26 al protocolo (20%).',
    'El yield se distribuye automáticamente cuando TradeAgent ejecuta release_funds() en el settlement. Sin acción manual requerida.',
  ],
  audit: [
    'Bundle #43 tiene 87/500 transacciones. Al llegar a 500, AuditAgent genera el Merkle root SHA-256 y acuña el Audit-NFT automáticamente.',
    'Para verificar el Merkle root: keccak256(merkle_root) debe coincidir con el tokenURI del Audit-NFT en Arbitrum. Verificable on-chain.',
    'Historial NEXUS-8821: Step 1→NexusRouter 14:32:01, Step 2→ComplianceAgent 14:32:21 (score 891), Step 9→Settlement 14:33:29. Total: 58s.',
  ],
};

function AgentQueryPanel({ agent }: { agent: { id: string; color: string; name: string; icon: string } }) {
  const [query, setQuery]     = useState('');
  const [response, setResp]   = useState('');
  const [typing, setTyping]   = useState(false);
  const [displayed, setDisp]  = useState('');
  const timerRef              = useRef<ReturnType<typeof setTimeout> | null>(null);

  const samples = SAMPLE_QUERIES[agent.id] ?? [];
  const responses = MOCK_RESPONSES[agent.id] ?? [];

  const sendQuery = (q: string) => {
    if (!q.trim() || typing) return;
    const resp = responses[Math.floor(Math.random() * responses.length)];
    setQuery(q);
    setResp('');
    setDisp('');
    setTyping(true);

    let i = 0;
    const tick = () => {
      if (i <= resp.length) {
        setDisp(resp.slice(0, i));
        i++;
        timerRef.current = setTimeout(tick, 18);
      } else {
        setTyping(false);
        setResp(resp);
      }
    };
    tick();
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return (
    <div className="mt-10 surface rounded-[14px] p-6" style={{ borderColor: '#232934' }}>
      <div className="flex items-center gap-3 mb-5">
        <span className="text-xl" style={{ color: '#E8EAEE' }}><Glyph g={agent.icon} /></span>
        <div>
          <p className="font-semibold tabular-nums text-sm" style={{ color: '#E8EAEE' }}>
            Consultar {agent.name}
          </p>
          <p className="text-white/35 text-xs">Simulación de respuesta del agente</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D9A957]" />
          <span className="text-xs text-[#D9A957]">Simulado</span>
        </div>
      </div>

      {/* Sample queries */}
      <div className="flex flex-wrap gap-2 mb-4">
        {samples.map((s) => (
          <button
            key={s}
            onClick={() => sendQuery(s)}
            className="text-sm min-h-[44px] px-3.5 rounded-lg transition-colors hover:!border-[#4A5466] text-left"
            style={{
              background: '#1B2029',
              border: '1px solid #323A47',
              color: '#E8EAEE',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendQuery(query)}
          placeholder={`Pregunta a ${agent.name}...`}
          className="flex-1 min-w-0 min-h-[44px] bg-[#0B0D11] rounded-lg px-4 text-[#E8EAEE] text-base sm:text-sm placeholder:text-[#A3ABB8]/70 focus:outline-none transition-colors"
          style={{ border: '1px solid #323A47' }}
        />
        <button
          onClick={() => sendQuery(query)}
          disabled={typing || !query.trim()}
          className="btn-secondary disabled:opacity-40"
        >
          Enviar
        </button>
      </div>

      {/* Response */}
      {(displayed || typing) && (
        <div
          className="terminal rounded-lg p-4 text-xs font-mono leading-relaxed"
          style={{ borderColor: '#232934' }}
        >
          <div className="flex items-center gap-2 mb-2 pb-2 border-b" style={{ borderColor: '#232934' }}>
            <span style={{ color: '#E8EAEE' }}>[{agent.name}]</span>
            <span className="text-white/25">→ respuesta</span>
            {typing && <span className="ml-auto text-xs font-mono animate-pulse" style={{ color: '#E8EAEE' }}>escribiendo…</span>}
          </div>
          <p style={{ color: '#E8EAEE' }}>
            {displayed}
            {typing && <span className="blink text-white/60">█</span>}
          </p>
        </div>
      )}
    </div>
  );
}
