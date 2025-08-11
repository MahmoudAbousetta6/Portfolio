'use client';

import { getContent } from "@/app/actions";
import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowLeft, Search, Filter } from "lucide-react";
import { ProjectsFilter } from "@/components/projects-filter";
import { DynamicTitle } from "@/components/dynamic-title";
import { useContent } from "@/hooks/use-content";
import { ContentLoader, ContentError } from "@/components/content-loader";

export default function ProjectsPage() {
  const { content, loading, error } = useContent();

  // Show loading state while content is being fetched
  if (loading) {
    return <ContentLoader message="Loading projects..." />;
  }

  // Show error state if content failed to load
  if (error || !content) {
    return <ContentError message={error || "Failed to load projects content"} />;
  }

  const projects = content.projects || [];
  const pageTitle = content.projectsPage?.title || 'All Projects';
  const pageSubtitle = content.projectsPage?.subtitle || 'Explore my complete portfolio of game development and extended reality projects.';
  const siteTitle = content.headerButtons?.siteTitle || 'XR Portfolio';
  const browserTitle = `${pageTitle} | ${siteTitle}`;

  // Filter out hidden projects
  const visibleProjects = projects.filter((project: any) => project.visible !== false);

  // Get unique categories from visible projects
  const categories = [...new Set(visibleProjects.map((p: any) => p.category))] as string[];

  return (
    <div className="min-h-screen bg-background">
      <DynamicTitle pageTitle={browserTitle} />
      {/* Header */}
      <div className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 md:px-6 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" asChild className="gap-2">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter font-heading mb-4">
              {pageTitle}
            </h1>
            {pageSubtitle && (
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                {pageSubtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Filter and Search */}
          <div className="mb-8">
            <ProjectsFilter projects={visibleProjects} categories={categories} />
          </div>


        </div>
      </div>
    </div>
  );
}
