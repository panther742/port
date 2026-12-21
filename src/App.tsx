/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_PANTHER_STATE,
  type PantherResumeState,
  type ServiceCategory,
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
  const [preselectedService, setPreselectedService] = useState<ServiceCategory | ''>('');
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

  const handleSelectServiceForContact = useCallback(
    (service: ServiceCategory) => {
      setPreselectedService(service);
      scrollToContact();
    },
    [scrollToContact]
  );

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
          onToggleEditMode={() => setIsEditMode((prev) => !prev)}
          onResetToDefaults={handleResetToDefaults}
          onUpdateField={handleUpdateField}
        />

        {/* 2. Professional Experience */}
        <ExperienceTimeline
          experiences={resumeState.experiences}
          isEditMode={isEditMode}
          onChangeExperiences={(next) => handleUpdateField('experiences', next)}
        />

        {/* 3. Software & Tools + 4. My Specializations & Crafting Bench */}
        <SoftwareAndSpecs
          software={resumeState.software}
          specializations={resumeState.specializations}
          skills={resumeState.skills}
          isEditMode={isEditMode}
          onChangeSoftware={(next) => handleUpdateField('software', next)}
          onChangeSpecializations={(next) => handleUpdateField('specializations', next)}
          onChangeSkills={(next) => handleUpdateField('skills', next)}
        />

        {/* 5. Creative Services + 6. Education & Certification */}
        <ServicesAndEducation
          services={resumeState.services}
          education={resumeState.education}
          isEditMode={isEditMode}
          onChangeServices={(next) => handleUpdateField('services', next)}
          onChangeEducation={(next) => handleUpdateField('education', next)}
          onSelectServiceForContact={handleSelectServiceForContact}
        />

        {/* 7. Selected Portfolio Projects (Editable & Uploadable) */}
        <EditablePortfolioGrid
          projects={resumeState.projects}
          onChangeProjects={(next) => handleUpdateField('projects', next)}
        />

        {/* 8. Contact */}
        <ContactSection
          name={resumeState.name}
          creativeIdentity={resumeState.creativeIdentity}
          specializationLine={resumeState.specializationLine}
          contact={resumeState.contact}
          isEditMode={isEditMode}
          preselectedService={preselectedService}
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
        onAdminClick={() => setAdminOpen(true)}
      />

      <JrPantherChat />
      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        resumeState={resumeState}
        onResetSiteContent={handleResetToDefaults}
        onOpenEditMode={() => setIsEditMode(true)}
      />
    </div>
  );
}
