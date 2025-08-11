import Image from "next/image";
import Link from "next/link";
import { Github, ExternalLink, Play, Apple, ArrowRight, ImageIcon } from "lucide-react";
import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ProjectCardProps = {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  githubUrl: string;
  demoUrl: string;
  playStoreUrl: string;
  appleStoreUrl: string;
  category: string;
  techStacks?: string[];
};

export function ProjectCard({ title, subtitle, description, imageUrl, imageHint, githubUrl, demoUrl, playStoreUrl, appleStoreUrl, category, techStacks }: ProjectCardProps) {
  const [imageError, setImageError] = useState(false);
  
  // Generate slug from title
  const generateSlug = (title: string): string => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  };

  // Handle image loading error
  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <Link href={`/projects/${generateSlug(title)}`} className="block">
      <Card className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-secondary/30 border-primary/20 hover:border-primary cursor-pointer">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-accent">{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full h-48 md:h-64 overflow-hidden rounded-lg border border-primary/30 bg-secondary/20 flex items-center justify-center">
            {!imageError ? (
              <Image
                src={imageUrl}
                alt={title}
                width={600}
                height={256}
                className="w-full h-full object-cover md:object-cover object-contain transition-transform duration-300 hover:scale-105"
                data-ai-hint={imageHint}
                onError={handleImageError}
                priority={false}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-muted-foreground">
                <ImageIcon className="w-16 h-16 mb-2 opacity-50" />
                <p className="text-sm text-center px-4">{title}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
