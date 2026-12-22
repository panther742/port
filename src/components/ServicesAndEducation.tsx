import { GraduationCap } from 'lucide-react';
import type { EducationEntry } from '../data/pantherData';
import { RevealOnScroll } from './RevealOnScroll';

interface ServicesAndEducationProps {
  education: EducationEntry[];
  foundationHeading: string;
  isEditMode: boolean;
  onChangeFoundationHeading: (next: string) => void;
  onChangeEducation: (next: EducationEntry[]) => void;
}

export function ServicesAndEducation({
  education,
  foundationHeading,
  isEditMode,
  onChangeFoundationHeading,
  onChangeEducation,
}: ServicesAndEducationProps) {
  const handleEduUpdate = (id: string, patch: Partial<EducationEntry>) => {
    onChangeEducation(education.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  return (
    <section id="education" className="py-16 sm:py-20 border-b-2 border-[#222923]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div>
          <RevealOnScroll>
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-mono text-[#F5B000] mb-2">
                04. Education &amp; Certification
              </p>
              {isEditMode ? (
                <input
                  type="text"
                  aria-label="Foundation section heading"
                  value={foundationHeading}
                  onChange={(e) => onChangeFoundationHeading(e.target.value)}
                  className="w-full mc-slot px-3 py-2 text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]"
                />
              ) : (
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
                  {foundationHeading}
                </h2>
              )}
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {education.map((edu, idx) => (
              <RevealOnScroll key={edu.id} delayMs={idx * 90}>
                <article className="mc-panel-elevated p-6 flex items-start justify-between gap-4 h-full">
                  {isEditMode ? (
                    <div className="w-full space-y-2.5">
                      <input
                        type="text"
                        aria-label="Qualification"
                        value={edu.qualification}
                        onChange={(e) =>
                          handleEduUpdate(edu.id, { qualification: e.target.value })
                        }
                        className="w-full mc-slot px-2.5 py-1.5 text-sm font-display text-[#F5B000]"
                      />
                      <input
                        type="text"
                        aria-label="Institution"
                        value={edu.institution}
                        onChange={(e) =>
                          handleEduUpdate(edu.id, { institution: e.target.value })
                        }
                        className="w-full mc-slot px-2.5 py-1.5 text-sm text-[#F2F4EE]"
                      />
                      <input
                        type="text"
                        aria-label="Year"
                        value={edu.year}
                        onChange={(e) => handleEduUpdate(edu.id, { year: e.target.value })}
                        className="w-28 mc-slot px-2.5 py-1.5 text-sm font-mono text-[#59A832]"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 mc-slot flex items-center justify-center shrink-0">
                          <GraduationCap className="w-5 h-5 text-[#F5B000]" />
                        </div>
                        <div>
                          <p className="text-xs font-mono text-[#96A293]">
                            Verified Credential
                          </p>
                          <h3 className="mt-1 font-display text-lg font-bold text-[#F2F4EE]">
                            {edu.qualification}
                          </h3>
                          {edu.institution.trim() && (
                            <p className="mt-1 text-sm text-[#C3CEC0]">{edu.institution}</p>
                          )}
                        </div>
                      </div>

                      <span className="mc-slot px-3 py-1.5 font-display text-sm font-bold text-[#59A832] tabular-nums shrink-0">
                        {edu.year}
                      </span>
                    </>
                  )}
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
