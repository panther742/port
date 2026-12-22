/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PANTHER_STATE,
  type PantherResumeState,
} from './data/pantherData';
import { Check, X } from 'lucide-react';
import {
  loadPantherStateFromStorage,
  savePantherStateToStorage,
  type LoggedInquiry,
} from './utils/pantherPortfolio';
import { Header } from './components/Header';
import { HeroAboutPanther } from './components/HeroAboutPanther';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { SoftwareAndSpecs } from './components/SoftwareAndSpecs';
import { ServicesAndEducation } from './components/ServicesAndEducation';
import { ServicesShowcase } from './components/ServicesShowcase';
import { EditablePortfolioGrid } from './components/EditablePortfolioGrid';
import { ExtraSkillsSection } from './components/ExtraSkillsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { JrPantherChat } from './components/JrPantherChat';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  const [savedState, setSavedState] = useState<PantherResumeState>(() =>
    loadPantherStateFromStorage()
  );
  const [draftState, setDraftState] = useState<PantherResumeState>(() =>
    loadPantherStateFromStorage()
  );
  const [isEditMode, setIsEditMode] = useState(false);
  // While Edit Mode is on the page edits a draft; Save commits it, Discard/exit restores it.
  const resumeState = isEditMode ? draftState : savedState;
  const [loggedInquiries, setLoggedInquiries] = useState<LoggedInquiry[]>([]);
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    savePantherStateToStorage(savedState);
  }, [savedState]);

  const handleUpdateField = useCallback(
    <K extends keyof PantherResumeState>(field: K, value: PantherResumeState[K]) => {
      setDraftState((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleSaveEdits = useCallback(() => {
    setSavedState(draftState);
    savePantherStateToStorage(draftState);
    setIsEditMode(false);
  }, [draftState]);

  const handleCancelEdits = useCallback(() => {
    setDraftState(savedState);
    setIsEditMode(false);
  }, [savedState]);

  const handleEnableEditMode = useCallback(() => {
    setDraftState(savedState);
    setIsEditMode(true);
  }, [savedState]);

  const handleToggleEditMode = useCallback(() => {
    setIsEditMode((prev) => {
      if (prev) {
        // Turning edit mode off without saving discards the draft.
        setDraftState(savedState);
        return false;
      }
      setDraftState(savedState);
      return true;
    });
  }, [savedState]);

  const hasUnsavedEdits = useMemo(
    () => isEditMode && JSON.stringify(draftState) !== JSON.stringify(savedState),
    [isEditMode, draftState, savedState]
  );

  const handleResetToDefaults = useCallback(() => {
    setSavedState(DEFAULT_PANTHER_STATE);
    setDraftState(DEFAULT_PANTHER_STATE);
    savePantherStateToStorage(DEFAULT_PANTHER_STATE);
    setIsEditMode(false);
  }, []);

  const scrollToContact = useCallback(() => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleLogInquiry = useCallback((inquiry: LoggedInquiry) => {
    setLoggedInquiries((prev) => [inquiry, ...prev]);
  }, []);

  return (
    <div className="min-h-screen mc-stone-bg text-[#F2F4EE]">
      <Header
        brandTitle={resumeState.creativeIdentity}
        onContactClick={scrollToContact}
      />

      <main>
        {/* 1. About Panther */}
        <HeroAboutPanther
          state={resumeState}
          isEditMode={isEditMode}
          onUpdateField={handleUpdateField}
        />

        {/* 2. Professional Experience */}
        <ExperienceTimeline
          experiences={resumeState.experiences}
          heading={resumeState.sectionTitles.experience}
          subtitle={resumeState.sectionTitles.experienceSubtitle}
          isEditMode={isEditMode}
          onChangeHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              experience: next,
            })
          }
          onChangeSubtitle={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              experienceSubtitle: next,
            })
          }
          onChangeExperiences={(next) => handleUpdateField('experiences', next)}
        />

        {/* 3. Software & Tools */}
        <SoftwareAndSpecs
          software={resumeState.software}
          heading={resumeState.sectionTitles.software}
          subtitle={resumeState.sectionTitles.softwareSubtitle}
          isEditMode={isEditMode}
          onChangeHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              software: next,
            })
          }
          onChangeSubtitle={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              softwareSubtitle: next,
            })
          }
          onChangeSoftware={(next) => handleUpdateField('software', next)}
        />

        {/* 04. Foundation (Education) */}
        <ServicesAndEducation
          education={resumeState.education}
          foundationHeading={resumeState.sectionTitles.foundation}
          isEditMode={isEditMode}
          onChangeFoundationHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              foundation: next,
            })
          }
          onChangeEducation={(next) => handleUpdateField('education', next)}
        />

        {/* 05. Explore Projects (editable gallery) */}
        <EditablePortfolioGrid
          projects={resumeState.projects}
          heading={resumeState.sectionTitles.gallery}
          isEditMode={isEditMode}
          onChangeHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              gallery: next,
            })
          }
          onChangeProjects={(next) => handleUpdateField('projects', next)}
        />

        {/* 06. Creative Services & Visual Mockup Showcase */}
        <ServicesShowcase
          services={resumeState.services}
          heading={resumeState.sectionTitles.services}
          subtitle={resumeState.sectionTitles.servicesSubtitle}
          isEditMode={isEditMode}
          onChangeHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              services: next,
            })
          }
          onChangeSubtitle={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              servicesSubtitle: next,
            })
          }
          onChangeServices={(next) => handleUpdateField('services', next)}
        />

        {/* 07. Extra Skills (editable showcase, same layout as 05) */}
        <ExtraSkillsSection
          extraSkills={resumeState.extraSkills}
          heading={resumeState.sectionTitles.extraSkills}
          subtitle={resumeState.sectionTitles.extraSkillsSubtitle}
          isEditMode={isEditMode}
          onChangeHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              extraSkills: next,
            })
          }
          onChangeSubtitle={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              extraSkillsSubtitle: next,
            })
          }
          onChangeExtraSkills={(next) => handleUpdateField('extraSkills', next)}
        />

        {/* 08. Contact */}
        <ContactSection
          name={resumeState.name}
          creativeIdentity={resumeState.creativeIdentity}
          heading={resumeState.sectionTitles.contact}
          subtitle={resumeState.sectionTitles.contactSubtitle}
          onChangeHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              contact: next,
            })
          }
          onChangeSubtitle={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              contactSubtitle: next,
            })
          }
          contact={resumeState.contact}
          isEditMode={isEditMode}
          loggedInquiries={loggedInquiries}
          onChangeContact={(next) => handleUpdateField('contact', next)}
          onLogInquiry={handleLogInquiry}
        />
      </main>

      <Footer
        name={resumeState.name}
        creativeIdentity={resumeState.creativeIdentity}
        professionalTitle={resumeState.professionalTitle}
        location={resumeState.contact.location}
      />

      {/* Edit Mode floating Save bar */}
      {isEditMode && (
        <div className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 sm:pb-4 pointer-events-none">
          <div className="max-w-[1200px] mx-auto mc-panel-elevated px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 pointer-events-auto shadow-[0_8px_28px_rgba(0,0,0,0.6)]">
            <p className="text-[11px] sm:text-xs font-mono text-[#AEB9AB]">
              <span className="text-[#F5B000] font-semibold">Edit Mode ON</span>
              <span aria-hidden="true"> · </span>
              {hasUnsavedEdits
                ? 'You have unsaved changes — press Save to apply them to the live site.'
                : 'Edit any text on the page, then press Save.'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSaveEdits}
                className="mc-btn-emerald px-4 py-2 text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={handleCancelEdits}
                className="mc-btn px-3.5 py-2 text-xs font-medium text-[#E7ECE4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <X className="w-4 h-4" />
                <span>Discard</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <JrPantherChat
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenEditMode={handleEnableEditMode}
        getSiteState={() => resumeState}
        onAgentUpdateState={(next) => {
          setSavedState(next);
          setDraftState(next);
          savePantherStateToStorage(next);
        }}
      />
      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        resumeState={resumeState}
        isEditMode={isEditMode}
        onToggleEditMode={handleToggleEditMode}
        onResetSiteContent={handleResetToDefaults}
      />
    </div>
  );
}
