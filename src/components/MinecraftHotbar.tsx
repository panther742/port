import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface HotbarSlot {
  keyNum: string;
  id: string;
  label: string;
  swatch: string;
  accent: string;
}

const HOTBAR_SLOTS: HotbarSlot[] = [
  { keyNum: '1', id: 'about', label: 'About', swatch: '#59A832', accent: '#7D5736' },
  { keyNum: '2', id: 'experience', label: 'Experience', swatch: '#F5B000', accent: '#B37700' },
  { keyNum: '3', id: 'software', label: 'Software', swatch: '#3CE3D6', accent: '#236661' },
  { keyNum: '4', id: 'services', label: 'Services', swatch: '#9E7446', accent: '#634424' },
  { keyNum: '5', id: 'projects', label: 'Projects', swatch: '#E07A2E', accent: '#8E3E14' },
  { keyNum: '6', id: 'contact', label: 'Contact', swatch: '#C9D2C5', accent: '#60666A' },
];

export function MinecraftHotbar() {
  const [activeId, setActiveId] = useState<string>('about');
  const [expanded, setExpanded] = useState<boolean>(false);

  useEffect(() => {
    const scrollToSection = (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        setActiveId(id);
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const match = HOTBAR_SLOTS.find((s) => s.keyNum === e.key);
      if (match) {
        scrollToSection(match.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const sections = HOTBAR_SLOTS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleJump = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside
      aria-label="Quick section hotbar"
      className={`hidden lg:flex fixed bottom-4 z-30 flex-col pointer-events-none ${
        expanded ? 'left-1/2 -translate-x-1/2 items-center' : 'right-5 items-end'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="pointer-events-auto mc-btn px-3 py-1.5 text-[11px] font-mono text-[#E7ECE4] inline-flex items-center gap-1.5 mb-1.5 cursor-pointer whitespace-nowrap shadow-[0_4px_0_rgba(0,0,0,0.45)]"
      >
        {expanded ? (
          <>
            <ChevronDown className="w-3.5 h-3.5 text-[#F5B000]" />
            <span>Hide Hotbar</span>
          </>
        ) : (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-[#F5B000]" />
            <span>Quick Hotbar (1–6)</span>
          </>
        )}
      </button>

      {expanded && (
        <div className="pointer-events-auto flex items-center gap-1.5 p-1.5 bg-[#121612] border-2 border-[#080A08] shadow-[0_6px_0_rgba(0,0,0,0.5)]">
          {HOTBAR_SLOTS.map((slot) => {
            const active = activeId === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => handleJump(slot.id)}
                className={`px-3 py-2 flex items-center gap-2 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#252D26] border-2 border-[#F5B000] text-[#F2F4EE]'
                    : 'mc-slot text-[#A8B4A5] hover:text-[#F2F4EE]'
                }`}
              >
                <span className="font-mono text-[10px] text-[#7D8A7B] tabular-nums">
                  {slot.keyNum}
                </span>
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 border border-black/70 shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${slot.swatch} 55%, ${slot.accent} 55%)`,
                  }}
                />
                <span className="font-medium">{slot.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}
