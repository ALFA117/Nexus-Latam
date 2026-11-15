'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConnectButton } from './ConnectButton';
import { Icon, NexusMark } from './Icon';

const NAV_LINKS = [
  { href: '/demo',        label: 'Demo' },
  { href: '/pitch',       label: 'Pitch' },
  { href: '/agents',      label: 'Agentes' },
  { href: '/trades',      label: 'Operaciones' },
  { href: '/yield',       label: 'Yield' },
  { href: '/compliance',  label: 'KYC' },
  { href: '/audit',       label: 'Auditoría' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-colors duration-200"
      style={{
        background:   scrolled || menuOpen ? 'rgba(11,13,17,0.96)' : 'rgba(11,13,17,0.6)',
        borderBottom: `1px solid ${scrolled || menuOpen ? '#232934' : 'transparent'}`,
      }}
    >
      <div className="max-w-[1328px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        <Link href="/" className="flex items-center gap-2.5 shrink-0 min-h-[44px]" aria-label="Nexus LATAM, inicio">
          <NexusMark size={28} />
          <span className="text-[15px] font-semibold text-[#E8EAEE] tracking-tight">
            Nexus <span className="text-[#A3ABB8] font-normal">LATAM</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1 flex-1 justify-center">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(link.href + '/');
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm transition-colors whitespace-nowrap ${
                  active ? 'text-[#E8EAEE] bg-[#14181E]' : 'text-[#A3ABB8] hover:text-[#E8EAEE]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <span className="hidden xl:inline-flex items-center gap-2 text-xs font-mono text-[#D9A957] border border-[#D9A95740] rounded-full px-2.5 py-1 whitespace-nowrap">
            <span className="status-dot status-warning" style={{ width: 6, height: 6 }} />
            Demo · Arbitrum Sepolia
          </span>
          <ConnectButton />
          <Link href="/trades" className="hidden lg:inline-flex btn-solid-cyan text-sm" style={{ minHeight: 40, padding: '8px 16px' }}>
            Abrir app
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-1">
          <ConnectButton />
          <button
            className="w-11 h-11 inline-flex items-center justify-center rounded-md text-[#A3ABB8] hover:text-[#E8EAEE] shrink-0"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#232934] px-4 pt-2 pb-5 flex flex-col">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center justify-between text-base text-[#E8EAEE] py-3 border-b border-[#232934]"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
              <Icon name="arrow" size={16} className="text-[#A3ABB8]" />
            </Link>
          ))}
          <p className="mt-4 text-xs font-mono text-[#D9A957]">Demo simulada · Arbitrum Sepolia</p>
          <Link href="/trades" onClick={() => setMenuOpen(false)} className="btn-solid-cyan w-full mt-3">
            Abrir app
          </Link>
        </div>
      )}
    </nav>
  );
}
