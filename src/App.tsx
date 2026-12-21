/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_PANTHER_STATE,
  type PantherResumeState,
} from './data/pantherData';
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
import { EditablePortfolioGrid } from './components/EditablePortfolioGrid';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { JrPantherChat } from './components/JrPantherChat';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  const [resumeState, setResumeState] = useState<PantherResumeState>(() =>
    loadPantherStateFromStorage()
  );
  const [isEditMode, setIsEditMode] = useState(false);
  const [loggedInquiries, setLoggedInquiries] = useState<LoggedInquiry[]>([]);
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    savePantherStateToStorage(resumeState);
  }, [resumeState]);

  const handleUpdateField = useCallback(
    <K extends keyof PantherResumeState>(field: K, value: PantherResumeState[K]) => {
      setResumeState((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleResetToDefaults = useCallback(() => {
    setResumeState(DEFAULT_PANTHER_STATE);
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

        {/* 5. Creative Services + 6. Education & Certification */}
        <ServicesAndEducation
          services={resumeState.services}
          education={resumeState.education}
          foundationHeading={resumeState.sectionTitles.foundation}
          servicesHeading={resumeState.sectionTitles.services}
          servicesSubtitle={resumeState.sectionTitles.servicesSubtitle}
          isEditMode={isEditMode}
          onChangeServicesSubtitle={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              servicesSubtitle: next,
            })
          }
          onChangeFoundationHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              foundation: next,
            })
          }
          onChangeServicesHeading={(next) =>
            handleUpdateField('sectionTitles', {
              ...resumeState.sectionTitles,
              services: next,
            })
          }
          onChangeServices={(next) => handleUpdateField('services', next)}
          onChangeEducation={(next) => handleUpdateField('education', next)}
        />

        {/* 7. Selected Portfolio Projects (Editable & Uploadable) */}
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

        {/* 8. Contact */}
        <ContactSection
          name={resumeState.name}
          creativeIdentity={resumeState.creativeIdentity}
          specializationLine={resumeState.specializationLine}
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

      <JrPantherChat onOpenAdmin={() => setAdminOpen(true)} />
      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        resumeState={resumeState}
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode((prev) => !prev)}
        onResetSiteContent={handleResetToDefaults}
      />
    </div>
  );
}
