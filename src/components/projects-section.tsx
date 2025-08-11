
'use client';

import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ProjectsSection({ content: projects, sectionTitles }: { content: any[]; sectionTitles?: any }) {
  
  if (!projects || projects.length === 0) return null;
  
  // Filter out hidden projects
  const visibleProjects = projects.filter((project: any) => project.visible !== false);
  
  if (visibleProjects.length === 0) return null;
  
  const featuredProjects = visibleProjects.slice(0, 4);

  return (
    <section id="projects" className="w-full min-h-screen flex items-center py-12 md:py-16 lg:py-20 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-6 text-center max-w-4xl mx-auto w-full">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-accent uppercase">{sectionTitles?.projects || 'Featured Projects'}</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed px-4">
              {sectionTitles?.projectsSubtitle || 'A selection of my work in game development and extended reality. Each project represents a unique challenge and a passion for creating engaging experiences.'}
            </p>
          </div>
        </div>
        <div className="mx-auto grid gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 mt-8 max-w-6xl w-full">
            {featuredProjects.map((project, index) => (
                <ProjectCard key={index} {...project} />
            ))}
        </div>
        <div className="mt-8 text-center">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground shadow-lg shadow-primary/30">
                <Link href="/projects">
                    View More <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
            </Button>
        </div>
      </div>
    </section>
  );
}
