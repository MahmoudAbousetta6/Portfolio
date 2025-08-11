import { getContent } from "@/app/actions";
import { ProjectDetailWrapper } from "@/components/project-detail-wrapper";
import { notFound } from "next/navigation";
import type { Metadata } from 'next';
import fs from 'fs/promises';
import path from 'path';

interface ProjectPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    
    // Try to get content, fallback to local file
    let content;
    try {
      content = await getContent();
    } catch (error) {
      // Fallback to local content
      const contentPath = path.join(process.cwd(), 'src', 'lib', 'content.json');
      const fileContent = await fs.readFile(contentPath, 'utf8');
      content = JSON.parse(fileContent);
    }
    
    if (!content) {
      return {
        title: 'Project | XR Portfolio',
      };
    }

    const projects = content.projects || [];
    const project = projects.find((p: any) => {
      const projectSlug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      return projectSlug === slug;
    });
    
    if (!project) {
      return {
        title: 'Project Not Found | XR Portfolio',
      };
    }

    const siteTitle = content.headerButtons?.siteTitle || 'XR Portfolio';
    return {
      title: `${project.title} | ${siteTitle}`,
      description: project.description || `View details about ${project.title}`,
    };
  } catch (error) {
    return {
      title: 'Project | XR Portfolio',
    };
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  try {
    // Await the params Promise directly
    const { slug } = await params;
    
    // Try to get content, fallback to local file
    let content;
    try {
      content = await getContent();
    } catch (error) {
      // Fallback to local content
      const contentPath = path.join(process.cwd(), 'src', 'lib', 'content.json');
      const fileContent = await fs.readFile(contentPath, 'utf8');
      content = JSON.parse(fileContent);
    }
    
    if (!content) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">No Content Available</h1>
            <p className="text-muted-foreground mb-4">
              The project content could not be loaded. Please try again later.
            </p>
            <a 
              href="/projects" 
              className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Back to Projects
            </a>
          </div>
        </div>
      );
    }

    
    // Find the project by creating a slug from the title
    const projects = content.projects || [];
    const project = projects.find((p: any) => {
      const projectSlug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      return projectSlug === slug;
    });
    
    // Show not found if project doesn't exist
    if (!project) {
      notFound();
    }

    return (
      <div className="min-h-screen bg-background">
        <ProjectDetailWrapper project={project} />
      </div>
    );
  } catch (error) {
    
    // Return a user-friendly error page
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">Something Went Wrong</h1>
          <p className="text-muted-foreground mb-4">
            We encountered an unexpected error while loading this page. Please try again.
          </p>
          <a 
            href="/projects" 
            className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Back to Projects
          </a>
        </div>
      </div>
    );
  }
} 