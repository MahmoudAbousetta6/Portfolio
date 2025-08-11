'use client';

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Github, ExternalLink, Play, Apple, Calendar, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProjectMediaSlider } from "@/components/project-media-slider";

type ProjectDetailProps = {
  project: {
    title: string;
    subtitle: string;
    description: string;
    imageUrl: string;
    imageHint: string;
    images?: string[];
    videoUrls?: string[];
    githubUrl: string;
    demoUrl: string;
    playStoreUrl: string;
    appleStoreUrl: string;
    category: string;
    techStacks?: string[];
  };
};

export function ProjectDetail({ project }: ProjectDetailProps) {
  // Helper function to check if a URL is valid and should be displayed
  const isValidUrl = (url: string | undefined): boolean => {
    return url && url !== "#" && url !== "" && url.trim() !== "";
  };

  // Only show the Project Links section if any of the main links exist
  const hasPrimaryLinks =
    isValidUrl(project.githubUrl) ||
    isValidUrl(project.demoUrl) ||
    isValidUrl(project.playStoreUrl);

  return (
    <div className="min-h-screen bg-background">
      {/* Header with back button */}
      <div className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 md:px-6 py-4">
          <Button variant="ghost" asChild className="gap-2">
            <Link href="/projects">
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Project Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                <Tag className="mr-1 h-3 w-3" />
                {project.category}
              </Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter font-headline text-accent mb-4">
              {project.title}
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-4">
              {project.description}
            </p>
            
            {project.techStacks && project.techStacks.length > 0 && (
              <div>
                <h3 className="text-2xl md:text-3xl font-bold tracking-tighter font-headline text-accent mb-4">Tech Stack</h3>
                <div className="flex flex-wrap gap-3">
                  {project.techStacks.map((tech, index) => (
                    <Badge key={index} variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                      <Tag className="mr-1 h-3 w-3" />
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

                    {/* Project Media */}
          <Card className="mb-8 overflow-hidden border-0 bg-transparent">
            <CardContent className="p-0">
              {/* Unified Media Slider */}
              {(project.images && Array.isArray(project.images) && project.images.length > 0) || (project.videoUrls && project.videoUrls.length > 0) ? (
                <ProjectMediaSlider 
                  images={project.images || []} 
                  videoUrls={project.videoUrls || []}
                  title={project.title}
                  autoPlay={false}
                  interval={5000}
                />
              ) : (
                // Fallback to single image
                <div className="aspect-video overflow-hidden">
                  <Image
                    src={project.imageUrl}
                    alt={project.title}
                    width={1200}
                    height={800}
                    className="h-full w-full object-contain"
                    data-ai-hint={project.imageHint}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Project Actions */}
          {hasPrimaryLinks && (
            <Card className="mb-8 bg-secondary/30 border-primary/20">
              <CardHeader>
                <CardTitle className="text-xl font-headline text-accent">Project Links</CardTitle>
                <CardDescription>
                  Explore the project through various platforms and resources
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {isValidUrl(project.githubUrl) && (
                    <Button variant="secondary" asChild className="bg-secondary/50 hover:bg-secondary/80 border border-secondary">
                      <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github className="mr-2 h-4 w-4" />
                        GitHub
                      </Link>
                    </Button>
                  )}
                  {isValidUrl(project.demoUrl) && (
                    <Button asChild className="bg-primary hover:bg-primary/80 text-primary-foreground shadow-lg shadow-primary/30">
                      <Link href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Live Demo
                      </Link>
                    </Button>
                  )}
                  {isValidUrl(project.playStoreUrl) && (
                    <Button variant="outline" asChild className="bg-green-50 hover:bg-green-100 border-green-200 text-green-700">
                      <Link href={project.playStoreUrl} target="_blank" rel="noopener noreferrer">
                        <Play className="mr-2 h-4 w-4" />
                        Play Store
                      </Link>
                    </Button>
                  )}
                  {isValidUrl(project.appleStoreUrl) && (
                    <Button variant="outline" asChild className="bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700">
                      <Link href={project.appleStoreUrl} target="_blank" rel="noopener noreferrer">
                        <Apple className="mr-2 h-4 w-4" />
                        App Store
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 