import { Briefcase, MapPin } from 'lucide-react';
import type { ExperienceEntry } from '../data/pantherData';
import { RevealOnScroll } from './RevealOnScroll';

interface ExperienceTimelineProps {
  experiences: ExperienceEntry[];
  heading: string;
  subtitle: string;
  isEditMode: boolean;
  onChangeHeading: (next: string) => void;
  onChangeSubtitle: (next: string) => void;
  onChangeExperiences: (next: ExperienceEntry[]) => void;
}

export function ExperienceTimeline({
  experiences,
  heading,
  subtitle,
  isEditMode,
  onChangeHeading,
  onChangeSubtitle,
  onChangeExperiences,
}: ExperienceTimelineProps) {
  const handleUpdate = (id: string, patch: Partial<ExperienceEntry>) => {
    onChangeExperiences(
      experiences.map((exp) => (exp.id === id ? { ...exp, ...patch } : exp))
    );
  };

  return (
    <section id="experience" className="py-16 sm:py-20 border-b-2 border-[#222923]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <RevealOnScroll>
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono text-[#F5B000] mb-2">
              02. Professional Experience
            </p>
            {isEditMode ? (
              <input
                type="text"
                aria-label="Experience section heading"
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
                aria-label="Experience section subtitle"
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

        <div className="relative">
          {/* Vertical Minecraft Stone/Gold Rail */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-7 top-4 bottom-4 w-1.5 bg-[#262E28] border border-[#090B09]"
          />

          <ol className="space-y-7">
            {experiences.map((exp, index) => {
              const isCurrent = Boolean(exp.isCurrent);
              return (
                <li key={exp.id} className="relative md:pl-20">
                  {/* Voxel Block Milestone Marker — positioned directly inside <li> outside transformed wrapper */}
                  <div
                    aria-hidden="true"
                    className={`hidden md:flex absolute left-2 top-6 w-11 h-11 items-center justify-center font-display text-sm font-bold border-2 border-[#090B09] shadow-[0_3px_0_rgba(0,0,0,0.45)] ${
                      isCurrent
                        ? 'bg-[#F5B000] text-[#121512] shadow-[inset_2px_2px_0_#FFE37A,inset_-2px_-2px_0_#9E6B00,0_3px_0_rgba(0,0,0,0.45)]'
                        : 'bg-[#28312A] text-[#59A832] shadow-[inset_2px_2px_0_rgba(255,255,255,0.12),inset_-2px_-2px_0_rgba(0,0,0,0.6),0_3px_0_rgba(0,0,0,0.45)]'
                    }`}
                  >
                    {exp.orderLabel}
                  </div>

                  <RevealOnScroll delayMs={index * 90}>
                    <article className="mc-panel-elevated p-6 sm:p-7">
                      {isEditMode ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="block">
                            <span className="text-[11px] font-mono text-[#9EA89A]">Company</span>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => handleUpdate(exp.id, { company: e.target.value })}
                              className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-mono text-[#9EA89A]">Role</span>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => handleUpdate(exp.id, { role: e.target.value })}
                              className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-mono text-[#9EA89A]">Status</span>
                            <input
                              type="text"
                              value={exp.statusLabel}
                              onChange={(e) => handleUpdate(exp.id, { statusLabel: e.target.value })}
                              className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-mono text-[#9EA89A]">
                              Duration / Employment
                            </span>
                            <input
                              type="text"
                              value={exp.duration}
                              onChange={(e) => handleUpdate(exp.id, { duration: e.target.value })}
                              className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                            />
                          </label>
                          <label className="block sm:col-span-2">
                            <span className="text-[11px] font-mono text-[#9EA89A]">
                              Location (optional)
                            </span>
                            <input
                              type="text"
                              value={exp.location}
                              onChange={(e) => handleUpdate(exp.id, { location: e.target.value })}
                              placeholder="Leave blank if not specified"
                              className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                            />
                          </label>
                        </div>
                      ) : (
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                              <span
                                className={
                                  isCurrent ? 'text-[#59A832] font-semibold' : 'text-[#9BA698]'
                                }
                              >
                                {exp.statusLabel}
                              </span>
                              <span className="text-[#667164]" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-[#F5B000] tabular-nums">{exp.duration}</span>
                              {exp.location && (
                                <>
                                  <span className="text-[#667164]" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[#C5D0C2]">
                                    <MapPin className="w-3.5 h-3.5 text-[#8A9787]" />
                                    {exp.location}
                                  </span>
                                </>
                              )}
                            </div>

                            <h3 className="mt-2.5 text-xl sm:text-2xl font-display font-bold text-[#F2F4EE]">
                              {exp.company}
                            </h3>

                            <p className="mt-2 inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#D2DBD0]">
                              <Briefcase className="w-4 h-4 text-[#F5B000] shrink-0" />
                              <span>{exp.role}</span>
                            </p>
                          </div>

                          <div className="shrink-0 mc-slot px-4 py-3 text-left lg:text-right">
                            <p className="text-[11px] font-mono text-[#8F9B8C]">
                              {isCurrent ? 'Current Workplace' : 'Previous Experience'}
                            </p>
                            <p className="mt-1 font-display text-sm font-bold text-[#F5B000] tabular-nums">
                              {exp.duration}
                            </p>
                          </div>
                        </div>
                      )}
                    </article>
                  </RevealOnScroll>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
