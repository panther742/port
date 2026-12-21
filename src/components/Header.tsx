import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PANTHER_ASSETS } from '../data/pantherData';

interface HeaderProps {
  brandTitle: string;
  onContactClick: () => void;
}

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#software', label: 'Software' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
];

export function Header({ brandTitle, onContactClick }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#141814] border-b-2 border-[#080A08] shadow-[0_3px_0_rgba(0,0,0,0.45)]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand Wordmark */}
        <a
          href="#about"
          className="flex items-center gap-2.5 shrink-0"
        >
          <span className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center shrink-0 p-0.5 bg-[#090B09] border-2 border-[#F5B000] shadow-[inset_2px_2px_0_rgba(255,227,122,0.3),inset_-2px_-2px_0_rgba(158,107,0,0.45),0_3px_0_rgba(0,0,0,0.5)]">
            <img
              src={PANTHER_ASSETS.pantherEmblemLogo}
              alt="PANTHER golden roaring panther emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain object-center drop-shadow-[0_0_4px_rgba(245,176,0,0.35)]"
            />
          </span>
          <span className="font-display text-xl font-bold tracking-wider text-[#F5B000] hover:text-[#FFD04D] transition-colors whitespace-nowrap">
            {brandTitle}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C2CCC0]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 border-b-2 border-transparent hover:border-[#F5B000] hover:text-[#F2F4EE] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onContactClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-display font-bold tracking-wide mc-btn-gold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden mc-btn p-2 text-[#F2F4EE] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#181D18] border-t-2 border-[#080A08] px-5 py-4 flex flex-col gap-3"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-[#DCE4D9] hover:text-[#F5B000] border-b border-white/5"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onContactClick();
            }}
            className="mt-1 px-4 py-2.5 text-xs font-display font-bold mc-btn-gold text-center cursor-pointer"
          >
            Contact
          </button>
        </nav>
      )}
    </header>
  );
}
