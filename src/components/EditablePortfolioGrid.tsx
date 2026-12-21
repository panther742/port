import { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  ImagePlus,
  Maximize2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  type EditablePortfolioProject,
  type PortfolioFilter,
  type ServiceCategory,
} from '../data/pantherData';
import {
  createEditableProjectCard,
  filterProjectCards,
  removeProjectCardById,
  updateProjectCardById,
} from '../utils/pantherPortfolio';
import { RevealOnScroll } from './RevealOnScroll';

interface EditablePortfolioGridProps {
  projects: EditablePortfolioProject[];
  heading: string;
  isEditMode: boolean;
  onChangeHeading: (next: string) => void;
  onChangeProjects: (next: EditablePortfolioProject[]) => void;
}

const SERVICE_OPTIONS: ServiceCategory[] = [
  'Logo Design',
  'Branding Identity',
  'Social Media Design',
  'Print Design',
  'Laser Cutting Design',
];

export function EditablePortfolioGrid({
  projects,
  heading,
  isEditMode,
  onChangeHeading,
  onChangeProjects,
}: EditablePortfolioGridProps) {
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cardEditMode, setCardEditMode] = useState(false);
  const [previewProject, setPreviewProject] = useState<EditablePortfolioProject | null>(null);
  const [lightboxProject, setLightboxProject] =
    useState<EditablePortfolioProject | null>(null);

  const visibleProjects = filterProjectCards(projects, activeFilter);

  // Leaving global Edit Mode also leaves card editing.
  useEffect(() => {
    if (!isEditMode) {
      setCardEditMode(false);
      setEditingId(null);
    }
  }, [isEditMode]);

  useEffect(() => {
    if (!lightboxProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxProject]);

  const handleAddCard = () => {
    const defaultCategory: ServiceCategory =
      activeFilter === 'All' ? 'Logo Design' : activeFilter;
    const created = createEditableProjectCard({
      title: `New ${defaultCategory} Slot`,
      category: defaultCategory,
      description: 'Upload your actual CorelDRAW or Photoshop artwork here and customize the title.',
      toolUsed: 'CorelDRAW',
    });
    onChangeProjects([...projects, created]);
    setEditingId(created.id);
  };

  const handleToggleCardEditMode = () => {
    setCardEditMode((prev) => {
      if (prev) setEditingId(null);
      return !prev;
    });
  };

  const handleFileUpload = (projectId: string, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeProjects(
          updateProjectCardById(projects, projectId, {
            imageUrl: reader.result,
            isPlaceholderSlot: false,
          })
        );
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section id="projects" className="py-16 sm:py-20 border-b-2 border-[#222923]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <RevealOnScroll>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-[#F5B000] mb-2">
                06. Explore Projects
              </p>
              {isEditMode ? (
                <input
                  type="text"
                  aria-label="Gallery section heading"
                  value={heading}
                  onChange={(e) => onChangeHeading(e.target.value)}
                  className="w-full mc-slot px-3 py-2 text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]"
                />
              ) : (
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
                  {heading}
                </h2>
              )}
            </div>

            {isEditMode && (
              <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-auto">
                <button
                  type="button"
                  onClick={handleToggleCardEditMode}
                  className={`px-4 py-2.5 text-xs font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    cardEditMode ? 'mc-btn-emerald' : 'mc-btn text-[#E7ECE4]'
                  }`}
                >
                  {cardEditMode ? <Check className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                  <span>{cardEditMode ? 'Done Editing' : 'Edit Projects'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddCard}
                  className="mc-btn-gold px-4 py-2.5 text-xs font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project Card</span>
                </button>
              </div>
            )}
          </div>
        </RevealOnScroll>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by category">
            {PORTFOLIO_CATEGORIES.map((cat) => {
              const active = activeFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveFilter(cat.id)}
                  className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'mc-btn-emerald font-semibold' : 'mc-btn text-[#C7D2C4]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-mono text-[#98A495] tabular-nums">
            Showing {visibleProjects.length} of {projects.length} editable projects
          </p>
        </div>

        {/* Project Cards Grid */}
        {visibleProjects.length === 0 ? (
          <div className="mc-panel p-10 text-center">
            <p className="font-display text-base text-[#F2F4EE]">
              No projects in {activeFilter} yet.
            </p>
            <p className="mt-2 text-sm text-[#AEB9AB]">
              {isEditMode
                ? 'Click \u201cAdd Project Card\u201d to create an editable slot for this category.'
                : 'New work is coming soon.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProjects.map((project) => {
              const isEditing = cardEditMode || editingId === project.id;
              return (
                <article
                  key={project.id}
                  className="mc-panel-elevated flex flex-col justify-between overflow-hidden"
                >
                  {/* Visual Item-Frame Artwork Slot */}
                  <div className="p-3 pb-0">
                    <div className="relative aspect-[4/3] w-full mc-slot overflow-hidden flex items-center justify-center">
                      {project.imageUrl ? (
                        <>
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setLightboxProject(project)}
                            aria-label={`Preview ${project.title} full screen`}
                            className="absolute top-2.5 right-2.5 mc-btn p-2 text-[#F2F4EE] cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <div className="p-5 text-center flex flex-col items-center">
                          <div className="w-12 h-12 mc-panel flex items-center justify-center mb-3">
                            <ImagePlus className="w-5 h-5 text-[#F5B000]" />
                          </div>
                          <p className="font-display text-xs text-[#E3EBE0]">
                            Empty Item Frame
                          </p>
                          <p className="mt-1 text-xs text-[#8E9B8B]">
                            Upload PNG, JPG, or WebP artwork
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body & Inline Edit Fields */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    {isEditing ? (
                      <div className="space-y-3">
                        <label className="block">
                          <span className="text-[11px] font-mono text-[#9EA89A]">
                            Project Title
                          </span>
                          <input
                            type="text"
                            value={project.title}
                            onChange={(e) =>
                              onChangeProjects(
                                updateProjectCardById(projects, project.id, {
                                  title: e.target.value,
                                })
                              )
                            }
                            className="mt-1 w-full mc-slot px-2.5 py-1.5 text-sm text-[#F2F4EE]"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[11px] font-mono text-[#9EA89A]">
                              Category
                            </span>
                            <select
                              value={project.category}
                              onChange={(e) =>
                                onChangeProjects(
                                  updateProjectCardById(projects, project.id, {
                                    category: e.target.value as ServiceCategory,
                                  })
                                )
                              }
                              className="mt-1 w-full mc-slot px-2 py-1.5 text-xs text-[#F2F4EE]"
                            >
                              {SERVICE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt} className="bg-[#141814]">
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block">
                            <span className="text-[11px] font-mono text-[#9EA89A]">
                              Tool Used
                            </span>
                            <input
                              type="text"
                              value={project.toolUsed}
                              onChange={(e) =>
                                onChangeProjects(
                                  updateProjectCardById(projects, project.id, {
                                    toolUsed: e.target.value,
                                  })
                                )
                              }
                              className="mt-1 w-full mc-slot px-2 py-1.5 text-xs text-[#F2F4EE]"
                            />
                          </label>
                        </div>

                        <label className="block">
                          <span className="text-[11px] font-mono text-[#9EA89A]">
                            Description
                          </span>
                          <textarea
                            rows={2}
                            value={project.description}
                            onChange={(e) =>
                              onChangeProjects(
                                updateProjectCardById(projects, project.id, {
                                  description: e.target.value,
                                })
                              )
                            }
                            className="mt-1 w-full mc-slot px-2.5 py-1.5 text-xs text-[#DCE4D9]"
                          />
                        </label>
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-[#98A495]">
                          <span className="text-[#F5B000]">{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.toolUsed}</span>
                        </div>
                        <h3 className="mt-2 font-display text-base font-bold text-[#F2F4EE] leading-snug">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#B7C2B4] leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                    )}

                    {/* View-state Edit button — only while Admin Panel Edit Mode is on */}
                    {isEditMode && !isEditing && (
                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => setEditingId(project.id)}
                          aria-label={`Edit ${project.title}`}
                          className="mc-btn px-3 py-1.5 text-xs font-medium text-[#E7ECE4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#F5B000]" />
                          <span>Edit</span>
                        </button>
                      </div>
                    )}

                    {/* Action Bar — only while editing cards in Edit Mode */}
                    {isEditing && (
                      <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <label className="mc-btn px-3 py-1.5 text-xs font-medium text-[#E7ECE4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
                          <Upload className="w-3.5 h-3.5 text-[#F5B000]" />
                          <span>{project.imageUrl ? 'Replace Image' : 'Upload Design'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            aria-label={`Upload image for ${project.title}`}
                            onChange={(e) =>
                              handleFileUpload(project.id, e.target.files?.[0] ?? null)
                            }
                            className="sr-only"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            if (editingId === project.id) setEditingId(null);
                            onChangeProjects(removeProjectCardById(projects, project.id));
                          }}
                          aria-label={`Delete ${project.title}`}
                          className="mc-btn p-1.5 text-[#D29B9B] hover:text-[#FCA5A5] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxProject && lightboxProject.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full screen preview of ${lightboxProject.title}`}
          className="fixed inset-0 z-50 bg-black/90 p-4 sm:p-8 flex items-center justify-center"
          onClick={() => setLightboxProject(null)}
        >
          <div
            className="max-w-4xl w-full mc-panel-elevated p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-white/10">
              <div>
                <p className="text-xs font-mono text-[#F5B000]">
                  {lightboxProject.category} · {lightboxProject.toolUsed}
                </p>
                <h3 className="mt-1 font-display text-lg text-[#F2F4EE]">
                  {lightboxProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxProject(null)}
                aria-label="Close preview"
                className="mc-btn p-2 text-[#F2F4EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mc-slot p-2 max-h-[70vh] overflow-hidden flex items-center justify-center">
              <img
                src={lightboxProject.imageUrl}
                alt={lightboxProject.title}
                referrerPolicy="no-referrer"
                className="max-h-[66vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
