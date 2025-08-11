'use client';

import React from "react";
import { HeroSection } from "@/components/hero-section";
import { BioSection } from "@/components/bio-section";
import { EducationSection } from "@/components/education-section";
import { ProjectsSection } from "@/components/projects-section";
import { TechStackSection } from "@/components/tech-stack-section";
import { AwardsSection } from "@/components/awards-section";
import { EventsSection } from "@/components/events-section";
import { ContactSection } from "@/components/contact-section";
import { DynamicTitle } from "@/components/dynamic-title";
import { useContent } from "@/hooks/use-content";
import { ContentLoader, ContentError } from "@/components/content-loader";

export default function Home() {
  const { content, loading, error } = useContent();

  // Show loading state while content is being fetched
  if (loading) {
    return <ContentLoader message="Loading portfolio..." />;
  }

  // Show error state if content failed to load
  if (error || !content) {
    return <ContentError message={error || "Failed to load portfolio content"} />;
  }

  // Define section components with their keys
  const sectionComponents = {
    bio: () => <BioSection content={content.bio} sectionTitles={content.sectionTitles} />,
    education: () => <EducationSection content={content.education} sectionTitles={content.sectionTitles} />,
    projects: () => <ProjectsSection content={content.projects} sectionTitles={content.sectionTitles} />,
    techStack: () => <TechStackSection content={content.techSkills} sectionTitles={content.sectionTitles} />,
    awards: () => <AwardsSection content={content.awards} sectionTitles={content.sectionTitles} />,
    events: () => <EventsSection content={content.events} sectionTitles={content.sectionTitles} />,
    contact: () => <ContactSection sectionTitles={content.sectionTitles} required={content.contactFormRequired} uploadSettings={content.contactFormUpload} />
  };

  // Default order if no navigation order is set
  const defaultOrder = ['bio', 'education', 'projects', 'techStack', 'awards', 'events', 'contact'];
  const navigationOrder = content.navigationOrder || defaultOrder;

  // Render sections based on navigation order
  const renderSections = () => {
    return navigationOrder.map((sectionKey: string) => {
      const isVisible = content.visibility?.[sectionKey as keyof typeof content.visibility] !== false;
      const SectionComponent = sectionComponents[sectionKey as keyof typeof sectionComponents];
      
      if (!SectionComponent || !isVisible) return null;
      
      return <React.Fragment key={sectionKey}>{SectionComponent()}</React.Fragment>;
    });
  };

  return (
    <>
      <DynamicTitle pageTitle={content.siteSettings?.pageTitle} />
      <HeroSection content={content.hero} sectionTitles={content.sectionTitles} />
      {renderSections()}
    </>
  );
}
