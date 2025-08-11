
'use client';

import { UserCircle } from "lucide-react";

export function BioSection({ content: bio, sectionTitles }: { content: any; sectionTitles?: any }) {
  
  if (!bio) return null;

  return (
    <section id="bio" className="w-full min-h-screen flex items-center py-12 md:py-16 lg:py-20 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-6 text-center max-w-4xl mx-auto w-full">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-accent uppercase">{sectionTitles?.bio || 'My Story'}</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed px-4">
              {sectionTitles?.bioSubtitle || bio.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
