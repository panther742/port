import type { SoftwareEntry } from '../data/pantherData';
import { clampProficiency } from '../utils/pantherPortfolio';
import { calculateXpSegments } from '../utils/minecraftWorld';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { RevealOnScroll } from './RevealOnScroll';

interface SoftwareAndSpecsProps {
  software: SoftwareEntry[];
  heading: string;
  subtitle: string;
  isEditMode: boolean;
  onChangeHeading: (next: string) => void;
  onChangeSubtitle: (next: string) => void;
  onChangeSoftware: (next: SoftwareEntry[]) => void;
}

function PixelToolEmblem({ monogram, isCorel }: { monogram: string; isCorel: boolean }) {
  return (
    <div
      className={`w-14 h-14 flex items-center justify-center font-display text-lg font-bold border-2 border-[#090B09] shrink-0 ${
        isCorel
          ? 'bg-[#4FA832] text-[#0D140B] shadow-[inset_2px_2px_0_#8BE067,inset_-2px_-2px_0_#2A6517]'
          : 'bg-[#2C7DA0] text-[#EFF9FF] shadow-[inset_2px_2px_0_#6FD3F5,inset_-2px_-2px_0_#17485E]'
      }`}
    >
      {monogram}
    </div>
  );
}

export function SoftwareAndSpecs({
  software,
  heading,
  subtitle,
  isEditMode,
  onChangeHeading,
  onChangeSubtitle,
  onChangeSoftware,
}: SoftwareAndSpecsProps) {
  const handleSoftwareUpdate = (id: string, patch: Partial<SoftwareEntry>) => {
    onChangeSoftware(
      software.map((item) =>
        item.id === id
          ? {
              ...item,
              ...patch,
              proficiency:
                patch.proficiency !== undefined
                  ? clampProficiency(patch.proficiency)
                  : item.proficiency,
            }
          : item
      )
    );
  };

  return (
    <section id="software" className="py-16 sm:py-20 border-b-2 border-[#222923]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-16">
        {/* 3. Software & Tools */}
        <div>
          <RevealOnScroll>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-mono text-[#F5B000] mb-2">
                03. Software &amp; Tools
              </p>
              {isEditMode ? (
                <input
                  type="text"
                  aria-label="Software section heading"
                  value={heading}
                  onChange={(e) => onChangeHeading(e.target.value)}
                  className="w-full mc-slot px-3 py-2 text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]"
                />
              ) : (
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
                  {heading}
                </h2>
              )}
              {isEditMode ? (
                <textarea
                  rows={2}
                  aria-label="Software section subtitle"
                  value={subtitle}
                  onChange={(e) => onChangeSubtitle(e.target.value)}
                  className="mt-3 w-full mc-slot px-3 py-2 text-sm text-[#AEB9AB] leading-relaxed"
                />
              ) : (
                <p className="mt-3 text-sm sm:text-[15px] text-[#AEB9AB] leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {software.map((item, idx) => {
              const isCorel = item.id === 'sw-coreldraw';
              const filledSegments = calculateXpSegments(item.proficiency, 10);

              return (
                <RevealOnScroll key={item.id} delayMs={idx * 90}>
                  <InteractiveTiltCard maxTilt={6}>
                    <div className="h-full mc-panel-elevated p-6 sm:p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <PixelToolEmblem monogram={item.monogram} isCorel={isCorel} />
                            <div>
                              {isEditMode ? (
                                <input
                                  type="text"
                                  aria-label="Software category"
                                  value={item.category}
                                  onChange={(e) =>
                                    handleSoftwareUpdate(item.id, { category: e.target.value })
                                  }
                                  className="mb-1 w-full mc-slot px-2.5 py-1 text-xs font-mono text-[#96A293]"
                                />
                              ) : (
                                <p className="text-xs font-mono text-[#96A293]">
                                  {item.category}
                                </p>
                              )}
                              {isEditMode ? (
                                <input
                                  type="text"
                                  aria-label="Software name"
                                  value={item.name}
                                  onChange={(e) =>
                                    handleSoftwareUpdate(item.id, { name: e.target.value })
                                  }
                                  className="mt-1 mc-slot px-2.5 py-1 text-base font-display text-[#F2F4EE]"
                                />
                              ) : (
                                <h3 className="mt-1 text-xl font-display font-bold text-[#F2F4EE]">
                                  {item.name}
                                </h3>
                              )}
                            </div>
                          </div>

                          <div className="text-right">
                            <span
                              className={`font-display text-2xl sm:text-3xl font-bold tabular-nums ${
                                isCorel ? 'text-[#59A832]' : 'text-[#3CE3D6]'
                              }`}
                            >
                              {item.proficiency}%
                            </span>
                          </div>
                        </div>

                        {/* Authentic 10-Segment Minecraft Progress Bar */}
                        <div className="mt-6">
                          <div
                            className="grid grid-cols-10 gap-1 p-1.5 mc-slot"
                            role="progressbar"
                            aria-label={`${item.name} proficiency`}
                            aria-valuenow={item.proficiency}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            {Array.from({ length: 10 }).map((_, segIdx) => {
                              const active = segIdx < filledSegments;
                              return (
                                <span
                                  key={segIdx}
                                  className={`h-3.5 block border border-black/60 transition-colors ${
                                    active
                                      ? isCorel
                                        ? 'bg-[#59A832] shadow-[inset_0_2px_0_#92E66B]'
                                        : 'bg-[#3CE3D6] shadow-[inset_0_2px_0_#A8FAF3]'
                                      : 'bg-[#1D231E]'
                                  }`}
                                />
                              );
                            })}
                          </div>

                          {isEditMode && (
                            <label className="mt-3 flex items-center gap-3 text-xs font-mono text-[#AEB9AB]">
                              <span>Adjust %</span>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={item.proficiency}
                                onChange={(e) =>
                                  handleSoftwareUpdate(item.id, {
                                    proficiency: Number(e.target.value),
                                  })
                                }
                                className="flex-1 accent-[#F5B000]"
                              />
                            </label>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/10">
                        {isEditMode ? (
                          <textarea
                            rows={2}
                            aria-label={`${item.name} summary`}
                            value={item.note}
                            onChange={(e) =>
                              handleSoftwareUpdate(item.id, { note: e.target.value })
                            }
                            className="w-full mc-slot px-2.5 py-2 text-xs text-[#DCE4D9]"
                          />
                        ) : (
                          <p className="text-sm text-[#BCC6B9] leading-relaxed">
                            {item.note}
                          </p>
                        )}
                      </div>
                    </div>
                  </InteractiveTiltCard>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
