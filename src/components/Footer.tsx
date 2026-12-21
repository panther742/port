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
        <div>
          <p className="font-display text-lg font-bold text-[#F5B000]">
            {creativeIdentity}
          </p>
          <p className="mt-1 text-xs text-[#9EA99B]">
            {name} · {professionalTitle} · {location}
          </p>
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
