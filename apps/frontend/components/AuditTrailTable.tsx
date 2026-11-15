'use client';

import { useEffect, useState } from 'react';
import { useNexusAPI }          from '../hooks/useNexusAPI';

interface AuditEntry {
  batchId:    string;
  txCount:    number;
  volumeUSDC: number;
  merkleRoot: string;
  nftId:      string;
  timestamp:  string;
}

const MOCK: AuditEntry[] = [
  { batchId: '#42', txCount: 500, volumeUSDC: 1_250_000, merkleRoot: '0xabc1...', nftId: '#1042', timestamp: '14:32' },
  { batchId: '#41', txCount: 500, volumeUSDC: 980_000,   merkleRoot: '0xdef2...', nftId: '#1041', timestamp: '09:11' },
  { batchId: '#40', txCount: 500, volumeUSDC: 1_100_000, merkleRoot: '0x789a...', nftId: '#1040', timestamp: '18:45' },
];

export function AuditTrailTable({ tradeId }: { tradeId?: string }) {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const { getAuditTrail }     = useNexusAPI();

  useEffect(() => {
    const data = tradeId ? MOCK.slice(0, 1) : MOCK;
    getAuditTrail(tradeId ?? '')
      .then(() => setEntries(data))
      .catch(() => setEntries(data));
  }, [tradeId]);

  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#232934]">
        <span className="text-sm text-[#E8EAEE]">Audit-NFT</span>
        <span className="text-xs text-[#D9A957]">Ejemplo · no emitidos</span>
      </div>

      <ul className="divide-y divide-[#232934]">
        {entries.map((e) => (
          <li key={e.batchId} className="px-4 py-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-[#E8EAEE]">Lote <span className="font-mono">{e.batchId}</span></span>
              <span className="font-mono text-xs text-[#A3ABB8]">{e.timestamp}</span>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <div className="flex gap-1.5"><dt className="text-[#A3ABB8]">Txs</dt><dd className="font-mono text-[#E8EAEE]">{e.txCount}</dd></div>
              <div className="flex gap-1.5"><dt className="text-[#A3ABB8]">Vol.</dt><dd className="font-mono text-[#E8EAEE]">${(e.volumeUSDC / 1_000_000).toFixed(2)}M</dd></div>
              <div className="flex gap-1.5"><dt className="text-[#A3ABB8]">NFT</dt><dd className="font-mono text-[#E8EAEE]">{e.nftId}</dd></div>
              <div className="flex gap-1.5 min-w-0"><dt className="text-[#A3ABB8]">Raíz</dt><dd className="font-mono text-[#A3ABB8] truncate">{e.merkleRoot}</dd></div>
            </dl>
          </li>
        ))}
      </ul>

      {entries.length === 0 && (
        <p className="text-center text-[#A3ABB8] py-8 text-sm">Sin lotes todavía</p>
      )}
    </div>
  );
}
