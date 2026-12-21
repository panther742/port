import { PANTHER_ASSETS } from '../data/pantherData';

interface FooterProps {
  name: string;
  creativeIdentity: string;
  professionalTitle: string;
  location: string;
}

export function Footer({
  name,
  creativeIdentity,
  professionalTitle,
  location,
}: FooterProps) {
  return (
    <footer className="bg-[#0F120F] border-t-2 border-[#080A08] pb-20 lg:pb-24">
      <div className="mc-grass-divider" aria-hidden="true" />
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 flex items-center justify-center shrink-0 p-0.5 bg-[#090B09] border-2 border-[#F5B000] shadow-[inset_2px_2px_0_rgba(255,227,122,0.3),inset_-2px_-2px_0_rgba(158,107,0,0.45),0_3px_0_rgba(0,0,0,0.5)]">
            <img
              src={PANTHER_ASSETS.pantherEmblemLogo}
              alt="PANTHER golden roaring panther emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain object-center drop-shadow-[0_0_4px_rgba(245,176,0,0.35)]"
            />
          </span>
          <div>
            <p className="font-display text-lg font-bold text-[#F5B000]">
              {creativeIdentity}
            </p>
            <p className="mt-1 text-xs text-[#9EA99B]">
              {name} · {professionalTitle} · {location}
            </p>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-xs text-[#B5C0B2]">
          <a href="#about" className="hover:text-[#F5B000] transition-colors">
            About
          </a>
          <a href="#experience" className="hover:text-[#F5B000] transition-colors">
            Experience
          </a>
          <a href="#software" className="hover:text-[#F5B000] transition-colors">
            Software
          </a>
          <a href="#services" className="hover:text-[#F5B000] transition-colors">
            Services
          </a>
          <a href="#projects" className="hover:text-[#F5B000] transition-colors">
            Projects
          </a>
          <a href="#contact" className="hover:text-[#F5B000] transition-colors">
            Contact
          </a>
        </nav>
      </div>
    </footer>
  );
}
