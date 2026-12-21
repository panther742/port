import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { SoftwareEntry, SpecializationEntry } from '../data/pantherData';
import { clampProficiency } from '../utils/pantherPortfolio';
import {
  calculateXpSegments,
  getCraftingRecipeForSpec,
} from '../utils/minecraftWorld';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { RevealOnScroll } from './RevealOnScroll';

interface SoftwareAndSpecsProps {
  software: SoftwareEntry[];
  specializations: SpecializationEntry[];
  skills: string[];
  isEditMode: boolean;
  onChangeSoftware: (next: SoftwareEntry[]) => void;
  onChangeSpecializations: (next: SpecializationEntry[]) => void;
  onChangeSkills: (next: string[]) => void;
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
  specializations,
  skills,
  isEditMode,
  onChangeSoftware,
  onChangeSpecializations,
  onChangeSkills,
}: SoftwareAndSpecsProps) {
  const [activeSpecId, setActiveSpecId] = useState<string>(
    specializations[0]?.id ?? 'spec-1'
  );

  const activeRecipe = getCraftingRecipeForSpec(activeSpecId);
  const activeSpec =
    specializations.find((s) => s.id === activeSpecId) ?? specializations[0];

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

  const handleSpecUpdate = (id: string, patch: Partial<SpecializationEntry>) => {
    onChangeSpecializations(
      specializations.map((spec) => (spec.id === id ? { ...spec, ...patch } : spec))
    );
  };

  const handleSkillChange = (index: number, value: string) => {
    const next = [...skills];
    next[index] = value;
    onChangeSkills(next);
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
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
                Core Production Toolkit &amp; XP Levels
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#AEB9AB] leading-relaxed">
                Exact resume-listed software proficiencies rendered as interactive 3D Minecraft tool cards.
              </p>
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
                              <p className="text-xs font-mono text-[#96A293]">
                                {item.category}
                              </p>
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
                            <p className="text-[11px] font-mono text-[#8E9A8B]">
                              XP Level
                            </p>
                          </div>
                        </div>

                        {/* Authentic 10-Segment Minecraft Experience Bar */}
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

        {/* 4. My Specializations + Interactive 3x3 Minecraft Crafting Table + Resume Skills Index */}
        <div>
          <RevealOnScroll>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-mono text-[#F5B000] mb-2">
                04. My Specializations &amp; Crafting Bench
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
                Design Specializations &amp; Craft Recipes
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#AEB9AB] leading-relaxed">
                Select any specialization to inspect how Parth combines his verified CorelDRAW and graphic design skills inside the 3×3 Crafting Bench.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: 5 Selectable Specializations */}
            <div className="lg:col-span-6 space-y-3">
              {specializations.map((spec, idx) => {
                const isActive = spec.id === activeSpecId;
                return (
                  <div
                    key={spec.id}
                    className={`transition-colors ${
                      isActive ? 'mc-panel-elevated border-[#F5B000]' : 'mc-panel'
                    }`}
                  >
                    {isEditMode ? (
                      <div className="p-4 space-y-2">
                        <input
                          type="text"
                          aria-label={`Specialization ${idx + 1} title`}
                          value={spec.title}
                          onChange={(e) =>
                            handleSpecUpdate(spec.id, { title: e.target.value })
                          }
                          className="w-full mc-slot px-2.5 py-1.5 text-sm font-display text-[#F5B000]"
                        />
                        <textarea
                          rows={2}
                          aria-label={`Specialization ${idx + 1} focus`}
                          value={spec.focus}
                          onChange={(e) =>
                            handleSpecUpdate(spec.id, { focus: e.target.value })
                          }
                          className="w-full mc-slot px-2.5 py-1.5 text-xs text-[#DCE4D9]"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveSpecId(spec.id)}
                        aria-pressed={isActive}
                        className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs font-mono">
                            <span className="text-[#F5B000] tabular-nums">
                              0{idx + 1}.
                            </span>
                            <span
                              className={
                                isActive ? 'text-[#59A832] font-semibold' : 'text-[#8F9B8C]'
                              }
                            >
                              {isActive ? 'Selected Recipe' : 'View Recipe'}
                            </span>
                          </div>
                          <h3 className="mt-1 font-display text-base sm:text-lg font-bold text-[#F2F4EE]">
                            {spec.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-[#B8C3B5] leading-relaxed">
                            {spec.focus}
                          </p>
                        </div>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Interactive 3x3 Minecraft Crafting Table Workbench */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 mc-panel-elevated p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b-2 border-[#2A332B]">
                <div>
                  <p className="text-xs font-mono text-[#F5B000]">Crafting Table</p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#F2F4EE]">
                    {activeSpec?.title ?? activeRecipe.title}
                  </h3>
                </div>
                <span className="text-xs font-mono text-[#A6B2A3]">
                  {activeRecipe.toolName}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
                {/* 3x3 Minecraft Crafting Grid */}
                <div
                  data-testid="crafting-grid"
                  className="grid grid-cols-3 gap-2 w-full sm:w-auto"
                >
                  {activeRecipe.grid.map((cell, i) => (
                    <div
                      key={i}
                      className={`w-full sm:w-24 h-20 mc-slot p-2 flex items-center justify-center text-center ${
                        cell
                          ? 'text-[#F2F4EE] bg-[#171C18]'
                          : 'text-transparent bg-[#101310]'
                      }`}
                    >
                      {cell ? (
                        <span className="text-[11px] font-mono leading-tight text-[#DCE5D8]">
                          {cell}
                        </span>
                      ) : (
                        <span className="w-2 h-2 bg-[#1D231E] block" aria-hidden="true" />
                      )}
                    </div>
                  ))}
                </div>

                <ArrowRight
                  className="w-6 h-6 text-[#F5B000] rotate-90 sm:rotate-0 shrink-0"
                  aria-hidden="true"
                />

                {/* Crafted Output Slot */}
                <div className="w-full sm:w-40 mc-slot p-4 border-2 border-[#F5B000] bg-[#1C2118] text-center">
                  <p className="text-[11px] font-mono text-[#F5B000]">Result</p>
                  <p className="mt-2 font-display text-sm font-bold text-[#F2F4EE] leading-snug">
                    {activeRecipe.outputLabel}
                  </p>
                  <p className="mt-2 text-[11px] font-mono text-[#59A832]">
                    Print-Ready
                  </p>
                </div>
              </div>

              {/* Clean Unboxed 7-Item Resume Skills Index */}
              <div className="mt-7 pt-5 border-t-2 border-[#2A332B]">
                <p className="text-xs font-mono text-[#96A293] mb-3">
                  Resume Skills Index ({skills.length})
                </p>
                {isEditMode ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {skills.map((skill, idx) => (
                      <input
                        key={idx}
                        type="text"
                        aria-label={`Skill ${idx + 1}`}
                        value={skill}
                        onChange={(e) => handleSkillChange(idx, e.target.value)}
                        className="mc-slot px-2.5 py-1.5 text-xs text-[#F2F4EE]"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#DCE4D9]">
                    {skills.map((skill, idx) => (
                      <span key={`${skill}-${idx}`} className="inline-flex items-center gap-3">
                        <span>{skill}</span>
                        {idx < skills.length - 1 && (
                          <span className="text-[#F5B000]" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
