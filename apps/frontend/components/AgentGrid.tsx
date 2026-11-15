'use client';

import Link from 'next/link';
import { Icon } from './Icon';

const AGENTS = [
  {
    id: 'router',
    name: 'Nexus Router',
    role: 'Orquestador',
    color: '#6E8EFB',
    icon: 'route',
    description: 'Clasifica cada solicitud y coordina el flujo entre los demás agentes. Es el único punto de entrada del protocolo.',
    skills: ['Ruteo', 'Cola de prioridad', 'Orquestación'],
  },
  {
    id: 'compliance',
    name: 'Compliance Agent',
    role: 'Verificación KYC / AML',
    color: '#A7B0C0',
    icon: 'shield',
    description: 'Ejecuta KYC/AML con Bitso Business y acuña un ComplianceNFT en Arbitrum con score, nivel y vigencia.',
    skills: ['KYC / AML', 'Risk scoring', 'FATF'],
  },
  {
    id: 'trade',
    name: 'Trade Agent',
    role: 'Cartas de crédito',
    color: '#D9A957',
    icon: 'file',
    description: 'Emite cartas de crédito programables como NFT, administra el escrow y libera el pago contra la entrega confirmada.',
    skills: ['Carta de crédito', 'Escrow', 'LC-NFT'],
  },
  {
    id: 'yield',
    name: 'Yield Agent',
    role: 'Rendimiento del escrow',
    color: '#4CB98A',
    icon: 'trend',
    description: 'Mientras la mercancía viaja, deposita el escrow en Aave V3 vía NexusVault y entrega el rendimiento al vendedor al liquidar.',
    skills: ['Aave V3', 'NexusVault', 'Gestión de riesgo'],
  },
  {
    id: 'audit',
    name: 'Audit Agent',
    role: 'Trazabilidad',
    color: '#C98D6B',
    icon: 'layers',
    description: 'Agrupa las operaciones en lotes con Merkle root y acuña un Audit NFT con el hash, verificable por cualquier regulador.',
    skills: ['Merkle tree', 'Audit NFT', 'Reportes'],
  },
];

export function AgentGrid() {
  return (
    <section id="agents" className="py-20 md:py-28 px-4 sm:px-6 border-b border-[#232934]">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
        <div className="lg:sticky lg:top-28 self-start">
          <p className="eyebrow mb-4">Capa de agentes</p>
          <h2 className="font-display text-4xl md:text-5xl text-[#E8EAEE] mb-5">
            Cinco agentes, una sola operación.
          </h2>
          <p className="text-[#A3ABB8] leading-relaxed max-w-md mb-8">
            Cada agente tiene una responsabilidad y herramientas propias. El orquestador los encadena en el orden en
            que un banco procesaría una carta de crédito, pero en segundos y con evidencia on-chain.
          </p>
          <Link href="/agents" className="btn-secondary">
            Ver los agentes en detalle
            <Icon name="arrow" size={16} />
          </Link>
        </div>

        <ol className="panel divide-y divide-[#232934]">
          {AGENTS.map((agent, i) => (
            <li key={agent.id} className="p-5 sm:p-6 grid grid-cols-[auto_1fr] gap-4 sm:gap-5">
              <div className="flex flex-col items-center gap-3">
                <span className="font-mono text-xs text-[#A3ABB8]">{String(i + 1).padStart(2, '0')}</span>
                <span
                  className="w-10 h-10 rounded-lg inline-flex items-center justify-center"
                  style={{ color: agent.color, background: `${agent.color}14`, border: `1px solid ${agent.color}33` }}
                >
                  <Icon name={agent.icon} size={18} />
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2">
                  <h3 className="text-lg font-semibold text-[#E8EAEE]">{agent.name}</h3>
                  <span className="text-sm text-[#A3ABB8]">{agent.role}</span>
                </div>
                <p className="text-[15px] text-[#A3ABB8] leading-relaxed mb-3">{agent.description}</p>
                <div className="flex flex-wrap gap-2">
                  {agent.skills.map((sk) => (
                    <span key={sk} className="text-xs font-mono text-[#A3ABB8] border border-[#323A47] rounded px-2 py-1">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
