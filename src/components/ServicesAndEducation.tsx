import { useEffect, useState } from 'react';
import { Check, Edit3, GraduationCap, ImagePlus, Plus, Trash2, Upload } from 'lucide-react';
import type { EducationEntry, ServiceEntry } from '../data/pantherData';
import { RevealOnScroll } from './RevealOnScroll';

interface ServicesAndEducationProps {
  services: ServiceEntry[];
  education: EducationEntry[];
  foundationHeading: string;
  servicesHeading: string;
  servicesSubtitle: string;
  isEditMode: boolean;
  onChangeFoundationHeading: (next: string) => void;
  onChangeServicesHeading: (next: string) => void;
  onChangeServicesSubtitle: (next: string) => void;
  onChangeServices: (next: ServiceEntry[]) => void;
  onChangeEducation: (next: EducationEntry[]) => void;
}

function IsometricVoxelIcon({ kind }: { kind: ServiceEntry['iconKey'] }) {
  const palette: Record<ServiceEntry['iconKey'], { top: string; left: string; right: string }> = {
    logo: { top: '#FFE37A', left: '#F5B000', right: '#B37700' },
    branding: { top: '#8BE067', left: '#59A832', right: '#326E1B' },
    social: { top: '#8CF4EB', left: '#3CE3D6', right: '#1E8D86' },
    print: { top: '#D2A679', left: '#9E7446', right: '#634424' },
    laser: { top: '#FCD34D', left: '#E07A2E', right: '#8E3E14' },
  };
  const c = palette[kind];

  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon points="19,3 34,11 19,19 4,11" fill={c.top} stroke="#0B0D0B" strokeWidth="2" />
      <polygon points="4,11 19,19 19,35 4,27" fill={c.left} stroke="#0B0D0B" strokeWidth="2" />
      <polygon points="34,11 19,19 19,35 34,27" fill={c.right} stroke="#0B0D0B" strokeWidth="2" />
    </svg>
  );
}

export function ServicesAndEducation({
  services,
  education,
  foundationHeading,
  servicesHeading,
  servicesSubtitle,
  isEditMode,
  onChangeFoundationHeading,
  onChangeServicesHeading,
  onChangeServicesSubtitle,
  onChangeServices,
  onChangeEducation,
}: ServicesAndEducationProps) {
  const [selectedId, setSelectedId] = useState<string>(services[0]?.id ?? 'srv-logo');
  const [servicesEditMode, setServicesEditMode] = useState(false);
  const activeService = services.find((s) => s.id === selectedId) ?? services[0];

  // Leaving global Edit Mode also leaves service editing.
  useEffect(() => {
    if (!isEditMode) setServicesEditMode(false);
  }, [isEditMode]);

  const handleAddService = () => {
    const created: ServiceEntry = {
      id: `srv-${Date.now()}`,
      title: 'Logo Design',
      description: 'Describe this service here.',
      iconKey: 'logo',
      mockupUrl: '',
      mockupAlt: 'Service mockup preview',
    };
    onChangeServices([...services, created]);
    setSelectedId(created.id);
  };

  const handleRemoveService = (id: string) => {
    const next = services.filter((srv) => srv.id !== id);
    onChangeServices(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const handleMockupUpload = (id: string, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleServiceUpdate(id, { mockupUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleServiceUpdate = (id: string, patch: Partial<ServiceEntry>) => {
    onChangeServices(services.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleEduUpdate = (id: string, patch: Partial<EducationEntry>) => {
    onChangeEducation(education.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  return (
    <section id="services" className="py-16 sm:py-20 border-b-2 border-[#222923]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-16">
        {/* 4. Education & Certification */}
        <div id="education">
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
        {/* 5. Design Services & Visual Mockup Showcase */}
        <div>
          <RevealOnScroll>
            <div className="max-w-2xl mb-10">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <p className="text-xs font-mono text-[#F5B000]">
                  05. Creative Services
                </p>
                {isEditMode && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setServicesEditMode((prev) => !prev)}
                      className={`px-3 py-2 text-xs font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                        servicesEditMode ? 'mc-btn-emerald' : 'mc-btn text-[#E7ECE4]'
                      }`}
                    >
                      {servicesEditMode ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Edit3 className="w-3.5 h-3.5" />
                      )}
                      <span>{servicesEditMode ? 'Done Editing' : 'Edit Services'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAddService}
                      className="mc-btn-gold px-3 py-2 text-xs font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Service</span>
                    </button>
                  </div>
                )}
              </div>
              {isEditMode ? (
                <input
                  type="text"
                  aria-label="Services section heading"
                  value={servicesHeading}
                  onChange={(e) => onChangeServicesHeading(e.target.value)}
                  className="w-full mc-slot px-3 py-2 text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]"
                />
              ) : (
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
                  {servicesHeading}
                </h2>
              )}
              {isEditMode ? (
                <textarea
                  rows={2}
                  aria-label="Services section subtitle"
                  value={servicesSubtitle}
                  onChange={(e) => onChangeServicesSubtitle(e.target.value)}
                  className="mt-3 w-full mc-slot px-3 py-2 text-sm text-[#AEB9AB] leading-relaxed"
                />
              ) : (
                <p className="mt-3 text-sm sm:text-[15px] text-[#AEB9AB] leading-relaxed">
                  {servicesSubtitle}
                </p>
              )}
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Service Selector Stack */}
            <div className="lg:col-span-5 space-y-3">
              {services.map((srv) => {
                const isActive = srv.id === activeService?.id;
                return (
                  <div
                    key={srv.id}
                    className={
                      isActive ? 'mc-panel-elevated border-[#F5B000]' : 'mc-panel'
                    }
                  >
                    {servicesEditMode ? (
                      <div className="p-4 space-y-2">
                        <input
                          type="text"
                          aria-label={`${srv.title} title`}
                          value={srv.title}
                          onChange={(e) =>
                            handleServiceUpdate(srv.id, {
                              title: e.target.value as ServiceEntry['title'],
                            })
                          }
                          className="w-full mc-slot px-2.5 py-1.5 font-display text-sm text-[#F5B000]"
                        />
                        <textarea
                          rows={2}
                          aria-label={`${srv.title} description`}
                          value={srv.description}
                          onChange={(e) =>
                            handleServiceUpdate(srv.id, { description: e.target.value })
                          }
                          className="w-full mc-slot px-2.5 py-1.5 text-xs text-[#DCE4D9]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setSelectedId(srv.id)}
                            className="mc-btn px-2.5 py-1.5 text-[11px] font-medium text-[#E7ECE4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <ImagePlus className="w-3.5 h-3.5 text-[#F5B000]" />
                            <span>Preview Mockup</span>
                          </button>
                          <div className="flex items-center gap-1.5">
                            <label className="mc-btn px-2.5 py-1.5 text-[11px] font-medium text-[#E7ECE4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
                              <Upload className="w-3.5 h-3.5 text-[#F5B000]" />
                              <span>{srv.mockupUrl ? 'Replace' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                aria-label={`Upload mockup for ${srv.title}`}
                                onChange={(e) =>
                                  handleMockupUpload(srv.id, e.target.files?.[0] ?? null)
                                }
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => handleRemoveService(srv.id)}
                              aria-label={`Delete ${srv.title}`}
                              className="mc-btn p-1.5 text-[#D29B9B] hover:text-[#FCA5A5] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedId(srv.id)}
                        aria-pressed={isActive}
                        className="w-full p-4 text-left flex items-start gap-4 cursor-pointer"
                      >
                        <IsometricVoxelIcon kind={srv.iconKey} />
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-bold text-[#F2F4EE]">
                            {srv.title}
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm text-[#B4C0B1] leading-relaxed">
                            {srv.description}
                          </p>
                        </div>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Realistic Studio Mockup framed in a Minecraft Showcase Frame */}
            {activeService && (
              <div className="lg:col-span-7 mc-panel-elevated p-4 sm:p-5 flex flex-col justify-between">
                <div className="relative aspect-[16/10] w-full mc-slot overflow-hidden">
                  {activeService.mockupUrl.trim() ? (
                    <img
                      src={activeService.mockupUrl}
                      alt={activeService.mockupAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[#8E9B8B]">
                      No image selected
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D100D]/90 via-[#0D100D]/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-[#F5B000]">
                        Featured Service Mockup
                      </p>
                      <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#F2F4EE]">
                        {activeService.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-sm text-[#C3CEC0]">
                  <p className="max-w-xl leading-relaxed">{activeService.description}</p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
