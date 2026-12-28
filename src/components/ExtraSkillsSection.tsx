import { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  ExternalLink,
  ImagePlus,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { ExtraSkillItem } from '../data/pantherData';
import { RevealOnScroll } from './RevealOnScroll';

interface ExtraSkillsSectionProps {
  extraSkills: ExtraSkillItem[];
  heading: string;
  subtitle: string;
  isEditMode: boolean;
  onChangeHeading: (next: string) => void;
  onChangeSubtitle: (next: string) => void;
  onChangeExtraSkills: (next: ExtraSkillItem[]) => void;
}

export function ExtraSkillsSection({
  extraSkills,
  heading,
  subtitle,
  isEditMode,
  onChangeHeading,
  onChangeSubtitle,
  onChangeExtraSkills,
}: ExtraSkillsSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(
    extraSkills.find((item) => item.title === 'Story Writing')?.id ?? extraSkills[0]?.id ?? ''
  );
  const [editingMode, setEditingMode] = useState(false);
  const activeItem = extraSkills.find((item) => item.id === selectedId) ?? extraSkills[0];

  // Leaving global Edit Mode also leaves item editing.
  useEffect(() => {
    if (!isEditMode) setEditingMode(false);
  }, [isEditMode]);

  const handleItemUpdate = (id: string, patch: Partial<ExtraSkillItem>) => {
    onChangeExtraSkills(extraSkills.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleAddItem = () => {
    const created: ExtraSkillItem = {
      id: `xskill-${Date.now()}`,
      title: 'New Extra Skill',
      description: 'Describe this project or skill here.',
      linkUrl: '',
      imageUrl: '',
      statsLine: '',
    };
    const next = [...extraSkills, created];
    onChangeExtraSkills(next);
    setSelectedId(created.id);
    setEditingMode(true);
  };

  const handleRemoveItem = (id: string) => {
    const next = extraSkills.filter((item) => item.id !== id);
    onChangeExtraSkills(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const handleImageUpload = (id: string, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleItemUpdate(id, { imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  // Keep selection valid when items change from outside.
  useEffect(() => {
    if (extraSkills.length > 0 && !extraSkills.some((item) => item.id === selectedId)) {
      setSelectedId(extraSkills[0].id);
    }
  }, [extraSkills, selectedId]);

  return (
    <section id="extra-skills" className="py-16 sm:py-20 border-b-2 border-[#222923]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <RevealOnScroll>
          <div className="max-w-2xl mb-10">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <p className="text-xs font-mono text-[#F5B000]">07. Extra Skills</p>
              {isEditMode && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMode((prev) => !prev)}
                    className={`px-3 py-2 text-xs font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                      editingMode ? 'mc-btn-emerald' : 'mc-btn text-[#E7ECE4]'
                    }`}
                  >
                    {editingMode ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Edit3 className="w-3.5 h-3.5" />
                    )}
                    <span>{editingMode ? 'Done Editing' : 'Edit Extra Skills'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="mc-btn-gold px-3 py-2 text-xs font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New</span>
                  </button>
                </div>
              )}
            </div>
            {isEditMode ? (
              <input
                type="text"
                aria-label="Extra Skills section heading"
                value={heading}
                onChange={(e) => onChangeHeading(e.target.value)}
                className="w-full mc-slot px-3 py-2 text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]"
              />
            ) : (
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">{heading}</h2>
            )}
            {isEditMode ? (
              <textarea
                rows={2}
                aria-label="Extra Skills section subtitle"
                value={subtitle}
                onChange={(e) => onChangeSubtitle(e.target.value)}
                className="mt-3 w-full mc-slot px-3 py-2 text-sm text-[#AEB9AB] leading-relaxed"
              />
            ) : (
              <p className="mt-3 text-sm sm:text-[15px] text-[#AEB9AB] leading-relaxed">{subtitle}</p>
            )}
          </div>
        </RevealOnScroll>

        {extraSkills.length === 0 ? (
          <div className="mc-panel p-10 text-center">
            <p className="font-display text-base text-[#F2F4EE]">No extra skills added yet.</p>
            <p className="mt-2 text-sm text-[#AEB9AB]">
              {isEditMode
                ? 'Click "Add New" to add your projects, links and reels.'
                : 'More of my work is coming soon.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Selector Stack */}
            <div className="lg:col-span-5 space-y-3">
              {extraSkills.map((item) => {
                const isActive = item.id === activeItem?.id;
                return (
                  <div key={item.id} className={isActive ? 'mc-panel-elevated border-[#F5B000]' : 'mc-panel'}>
                    {editingMode ? (
                      <div className="p-4 space-y-2">
                        <input
                          type="text"
                          aria-label={`${item.title} title`}
                          value={item.title}
                          onChange={(e) => handleItemUpdate(item.id, { title: e.target.value })}
                          className="w-full mc-slot px-2.5 py-1.5 font-display text-sm text-[#F5B000]"
                        />
                        <textarea
                          rows={2}
                          aria-label={`${item.title} description`}
                          value={item.description}
                          onChange={(e) => handleItemUpdate(item.id, { description: e.target.value })}
                          className="w-full mc-slot px-2.5 py-1.5 text-xs text-[#DCE4D9]"
                        />
                        <input
                          type="url"
                          aria-label={`${item.title} link URL`}
                          placeholder="https://..."
                          value={item.linkUrl}
                          onChange={(e) => handleItemUpdate(item.id, { linkUrl: e.target.value })}
                          className="w-full mc-slot px-2.5 py-1.5 text-xs text-[#DCE4D9]"
                        />
                        <input
                          type="text"
                          aria-label={`${item.title} stats line`}
                          placeholder="Followers: —  ·  Subscribers: —"
                          value={item.statsLine ?? ''}
                          onChange={(e) => handleItemUpdate(item.id, { statsLine: e.target.value })}
                          className="w-full mc-slot px-2.5 py-1.5 text-xs text-[#DCE4D9]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className="mc-btn px-2.5 py-1.5 text-[11px] font-medium text-[#E7ECE4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <ImagePlus className="w-3.5 h-3.5 text-[#F5B000]" />
                            <span>Preview</span>
                          </button>
                          <div className="flex items-center gap-1.5">
                            <label className="mc-btn px-2.5 py-1.5 text-[11px] font-medium text-[#E7ECE4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
                              <Upload className="w-3.5 h-3.5 text-[#F5B000]" />
                              <span>{item.imageUrl ? 'Replace' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                aria-label={`Upload image for ${item.title}`}
                                onChange={(e) =>
                                  handleImageUpload(item.id, e.target.files?.[0] ?? null)
                                }
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              aria-label={`Delete ${item.title}`}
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
                        onClick={() => {
                          setSelectedId(item.id);
                        }}
                        aria-pressed={isActive}
                        className="w-full p-4 text-left flex items-start gap-4 cursor-pointer"
                      >
                        <span
                          className="w-10 h-10 flex items-center justify-center shrink-0 text-[#121512]"
                          style={{
                            backgroundColor: '#F5B000',
                            border: '2px solid #090B09',
                            boxShadow: 'inset 2px 2px 0 #FFE37A, inset -2px -2px 0 #9E6B00',
                          }}
                        >
                          <Sparkles className="w-4 h-4" strokeWidth={2.5} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-bold text-[#F2F4EE]">{item.title}</h3>
                          <p className="mt-1 text-xs sm:text-sm text-[#B4C0B1] leading-relaxed">
                            {item.description}
                          </p>
                          {item.statsLine?.trim() && (
                            <p className="mt-2 text-xs font-mono text-[#F5B000] leading-relaxed">
                              {item.statsLine}
                            </p>
                          )}
                        </div>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Preview Panel */}
            {activeItem && (
              <div
                className="lg:col-span-7 mc-panel-elevated p-4 sm:p-5 flex flex-col justify-between"
                style={{ justifyContent: 'flex-start' }}
              >
                <div className="relative aspect-[16/10] w-full mc-slot overflow-hidden">
                  {activeItem.imageUrl.trim() ? (
                    <img
                      src={activeItem.imageUrl}
                      alt={activeItem.title}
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
                      <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#F2F4EE]">
                        {activeItem.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <div
                  className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-sm text-[#C3CEC0]"
                  style={{ marginTop: 0, paddingTop: 4 }}
                >
                  <div className="max-w-xl">
                    <p className="leading-relaxed">{activeItem.description}</p>
                    {activeItem.statsLine?.trim() && (
                      <p className="mt-2 text-xs font-mono text-[#F5B000] leading-relaxed">
                        {activeItem.statsLine}
                      </p>
                    )}
                  </div>
                  {activeItem.linkUrl.trim() && (
                    <a
                      href={activeItem.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mc-btn-gold px-3.5 py-2 text-xs font-display font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>Open Link</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </section>
  );
}
