import { ArrowDownRight } from 'lucide-react';
import { PANTHER_ASSETS, type PantherResumeState } from '../data/pantherData';

interface HeroAboutPantherProps {
  state: PantherResumeState;
  isEditMode: boolean;
  onUpdateField: <K extends keyof PantherResumeState>(
    field: K,
    value: PantherResumeState[K]
  ) => void;
}

export function HeroAboutPanther({
  state,
  isEditMode,
  onUpdateField,
}: HeroAboutPantherProps) {
  const corel = state.software.find((s) => s.id === 'sw-coreldraw') ?? state.software[0];
  const photoshop = state.software.find((s) => s.id === 'sw-photoshop') ?? state.software[1];
  const currentExp = state.experiences.find((e) => e.isCurrent) ?? state.experiences[0];
  const prevExp = state.experiences.find((e) => !e.isCurrent) ?? state.experiences[1];

  return (
    <section id="about" className="relative pt-8 pb-12 sm:pt-10 sm:pb-14">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Top Utility Strip (kept outside top navigation bar) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-4 border-b-2 border-[#232A24]">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#AEB9AB]">
            <span className="text-[#F5B000] font-semibold">01. About Panther</span>
            <span aria-hidden="true">·</span>
            <span>{state.professionalTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{state.contact.location}</span>
          </div>
        </div>

        {/* Hero Identity Panel + PANTHER Brand Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Hero Identity Column */}
          <div className="lg:col-span-7 flex flex-col justify-between mc-panel p-6 sm:p-7">
            <div>
              {/* Parth's Uploaded Character Portrait + Name Lockup */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-6">
                <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 p-1.5 bg-[#F5B000] border-2 border-[#090B09] shadow-[inset_2px_2px_0_#FFE37A,inset_-2px_-2px_0_#9E6B00,0_4px_0_rgba(0,0,0,0.45)]">
                  <div className="w-full h-full bg-[#090B09] overflow-hidden">
                    <img
                      src={PANTHER_ASSETS.parthRealPhoto}
                      alt="Parth Ahir (PANTHER) character avatar"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  {isEditMode ? (
                    <div className="space-y-2">
                      <label className="block">
                        <span className="text-[11px] font-mono text-[#9EA89A]">Creative Identity</span>
                        <input
                          type="text"
                          value={state.creativeIdentity}
                          onChange={(e) => onUpdateField('creativeIdentity', e.target.value)}
                          className="mt-1 w-full mc-slot px-2.5 py-1.5 text-sm font-display text-[#F5B000]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-mono text-[#9EA89A]">Full Name</span>
                        <input
                          type="text"
                          value={state.name}
                          onChange={(e) => onUpdateField('name', e.target.value)}
                          className="mt-1 w-full mc-slot px-2.5 py-1.5 text-sm text-[#F2F4EE]"
                        />
                      </label>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-mono text-[#59A832] tracking-wide">
                        Creative Identity · {state.creativeIdentity}
                      </p>
                      <h1 className="mt-1.5 text-2xl sm:text-4xl font-display font-bold leading-tight text-[#F2F4EE]">
                        {state.name}
                      </h1>
                      <p className="mt-2 text-sm font-semibold text-[#F5B000]">
                        {state.professionalTitle}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Specialization Line */}
              <div className="pb-5 mb-5 border-b-2 border-[#262E27]">
                {isEditMode ? (
                  <label className="block">
                    <span className="text-[11px] font-mono text-[#9EA89A]">Specialization Line</span>
                    <input
                      type="text"
                      value={state.specializationLine}
                      onChange={(e) => onUpdateField('specializationLine', e.target.value)}
                      className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                    />
                  </label>
                ) : (
                  <p className="text-sm sm:text-[15px] font-medium text-[#E0E7DC]">
                    {state.specializationLine}
                  </p>
                )}
              </div>

              {/* Verified Resume About Me Prose */}
              <div>
                <h2 className="text-xs font-display tracking-wider text-[#95A391] mb-2.5">
                  About Me
                </h2>
                {isEditMode ? (
                  <textarea
                    rows={4}
                    aria-label="About Me description"
                    value={state.aboutMe}
                    onChange={(e) => onUpdateField('aboutMe', e.target.value)}
                    className="w-full mc-slot px-3 py-2.5 text-sm leading-relaxed text-[#F2F4EE]"
                  />
                ) : (
                  <p className="text-[15px] sm:text-base leading-relaxed text-[#CFD8CC]">
                    {state.aboutMe}
                  </p>
                )}
              </div>
            </div>

            {/* Hero Action Row */}
            <div className="mt-7 pt-5 border-t-2 border-[#262E27] flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="mc-btn-gold px-5 py-2.5 text-xs sm:text-sm font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Selected Projects</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>
              <a
                href="#experience"
                className="mc-btn px-4 py-2.5 text-xs sm:text-sm font-medium text-[#E7ECE4] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Experience Path</span>
              </a>
            </div>
          </div>

          {/* PANTHER Brand Banner (from character sheet) */}
          <div className="lg:col-span-5 mc-panel-elevated p-4 sm:p-5 flex flex-col gap-4">
            <div className="relative flex-1 min-h-[280px] mc-slot overflow-hidden border-2 border-[#F5B000]">
              <img
                src={PANTHER_ASSETS.pantherStoryPoster}
                alt="PANTHER brand banner — character poster with the tagline Silence Builds Legends"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D100D]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3">
                <p className="text-[11px] font-mono text-[#FFE37A] tracking-wider">
                  PANTHER · SILENCE BUILDS LEGENDS.
                </p>
                <span className="px-2 py-0.5 bg-[#0D100D]/80 border border-[#F5B000] text-[10px] font-mono text-[#F5B000]">
                  BRAND BANNER
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="mc-slot p-2 flex flex-col items-center text-center">
                <img
                  src={PANTHER_ASSETS.pantherLogoLockup}
                  alt="PANTHER logo lockup"
                  referrerPolicy="no-referrer"
                  className="w-full h-16 object-cover object-center"
                />
                <p className="mt-1.5 text-[10px] font-mono text-[#9BA698]">LOGO</p>
              </div>
              <div className="mc-slot p-2 flex flex-col items-center text-center">
                <img
                  src={PANTHER_ASSETS.pantherCharacterLook}
                  alt="PANTHER character look sheet"
                  referrerPolicy="no-referrer"
                  className="w-full h-16 object-cover object-center"
                />
                <p className="mt-1.5 text-[10px] font-mono text-[#9BA698]">LOOK</p>
              </div>
              <div className="mc-slot p-2 flex flex-col items-center text-center">
                <img
                  src={PANTHER_ASSETS.pantherQuoteBanner}
                  alt="PANTHER brand quote banner"
                  referrerPolicy="no-referrer"
                  className="w-full h-16 object-cover object-center"
                />
                <p className="mt-1.5 text-[10px] font-mono text-[#9BA698]">QUOTE</p>
              </div>
            </div>
          </div>

        </div>

        {/* Full-Width 4-Column Verified Resume Highlights Row */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="mc-panel p-4">
            <p className="text-xs font-mono text-[#9BA698]">{corel?.name ?? 'CorelDRAW'}</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-[#59A832] tabular-nums">
              {corel?.proficiency ?? 99}%
            </p>
            <p className="mt-1 text-xs text-[#BAC4B7]">Resume-listed proficiency</p>
          </div>

          <div className="mc-panel p-4">
            <p className="text-xs font-mono text-[#9BA698]">{photoshop?.name ?? 'Adobe Photoshop'}</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-[#3CE3D6] tabular-nums">
              {photoshop?.proficiency ?? 50}%
            </p>
            <p className="mt-1 text-xs text-[#BAC4B7]">Resume-listed proficiency</p>
          </div>

          <div className="mc-panel p-4">
            <p className="text-xs font-mono text-[#9BA698]">{currentExp?.statusLabel ?? 'Currently Working'}</p>
            <p className="mt-1.5 font-display text-lg font-bold text-[#F5B000] leading-snug">
              {currentExp?.company ?? 'Ajmera Fashion'}
            </p>
            <p className="mt-1 text-xs text-[#BAC4B7]">
              {currentExp?.role ?? 'Graphics Designer (Leader)'} · {currentExp?.duration ?? 'Currently Working'}
            </p>
          </div>

          <div className="mc-panel p-4">
            <p className="text-xs font-mono text-[#9BA698]">{prevExp?.duration ?? '2 Years 6 Months'} Experience</p>
            <p className="mt-1.5 font-display text-lg font-bold text-[#F2F4EE] leading-snug">
              {prevExp?.company ?? 'Vihan Art Studio'}
            </p>
            <p className="mt-1 text-xs text-[#BAC4B7]">
              {prevExp?.location ?? 'Vesu, Surat'} · {prevExp?.role ?? 'Graphics Designer (Leader)'}
            </p>
          </div>
        </div>
      </div>

      {/* Minecraft Grass Block Strip & Skills Marquee Divider */}
      <div className="mt-12">
        <div className="mc-grass-divider" aria-hidden="true" />
        <div className="bg-[#181D19] border-b-2 border-[#080A08] py-3 overflow-hidden">
          <div className="flex w-max animate-marquee gap-8 text-xs font-display tracking-wider text-[#B6C2B3]">
            {[...state.skills, ...state.skills, ...state.skills].map((skill, idx) => (
              <span key={`${skill}-${idx}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{skill}</span>
                <span className="text-[#F5B000]" aria-hidden="true">
                  ■
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
