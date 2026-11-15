'use client';

/**
 * The backend/agents (apps/agents, apps/api) aren't deployed anywhere — only
 * apps/frontend ships to Vercel (see vercel.json). Every "live" number, agent
 * trace, and trade this component's siblings render is a scripted client-side
 * simulation, not a real API/on-chain call. This is the one shared, honest
 * label for all of them, styled like AgentStatusPanel's existing "· sim" tag
 * so it reads as one consistent house style, not a bolted-on disclaimer.
 */
export function DemoBadge({ label = 'Datos de demo' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-mono max-w-full rounded-md border border-[#D9A95740] bg-[#D9A95710] px-2.5 py-1">
      <span className="w-1.5 h-1.5 rounded-full bg-[#D9A957] shrink-0" />
      <span className="text-[#D9A957]">{label}</span>
    </span>
  );
}
