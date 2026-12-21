import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { MEMORIES, SITE_CONTENT } from '../data/memories';

const NAV_LINKS = [
  { href: '#universe', label: 'Orbit' },
  { href: '#moments', label: `${MEMORIES.length} Moments` },
  { href: '#memories', label: 'Memories' },
  { href: '#finale', label: 'Finale' },
];

export default function Navigation({ onMenuOpenChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    onMenuOpenChange?.(menuOpen);
  }, [menuOpen, onMenuOpenChange]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleClose = () => {
    setMenuOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[60] bg-gradient-to-b from-[#170914]/92 via-[#170914]/58 to-transparent">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="#hero"
          className="inline-flex min-h-[44px] items-center font-display text-xl italic tracking-[0.02em] text-[#FDF5F8] transition-colors hover:text-[#F9C6DA]"
        >
          {SITE_CONTENT.title}
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-[44px] items-center text-xs font-medium tracking-[0.12em] uppercase text-[#E6C9D8] transition-colors hover:text-[#FDF5F8]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#A36B88] bg-[#240F1F] px-3.5 text-xs font-medium tracking-[0.1em] uppercase text-[#FDF5F8] transition-colors hover:border-[#F9C6DA] md:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#170914] px-6 py-6 md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-xl italic text-[#FDF5F8]">
              {SITE_CONTENT.title}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={handleClose}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#A36B88] bg-[#240F1F] text-[#FDF5F8] hover:border-[#F9C6DA]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile section navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[52px] items-baseline gap-4 border-b border-[#A36B88]/40 py-3 font-display text-3xl font-light text-[#FDF5F8] transition-colors hover:text-[#F9C6DA]"
              >
                <span className="text-sm italic text-[#F4A9C8]">0{idx + 1}</span>
                <span>{link.label}</span>
              </a>
            ))}
          </nav>

          <p className="text-xs text-[#E6C9D8]">
            Press Escape or close to return to the solar system.
          </p>
        </div>
      )}
    </header>
  );
}
