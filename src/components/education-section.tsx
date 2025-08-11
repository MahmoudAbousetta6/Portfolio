
'use client';

import { GraduationCap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function EducationSection({ content: education, sectionTitles }: { content: any[]; sectionTitles?: any }) {
  
  if (!education || education.length === 0) return null;

  return (
    <section id="education" className="w-full min-h-screen flex items-center py-12 md:py-16 lg:py-20 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-6 text-center max-w-4xl mx-auto w-full">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-accent uppercase">{sectionTitles?.education || 'Education'}</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed px-4">
              {sectionTitles?.educationSubtitle || 'My academic background has provided me with a strong foundation in computer science and specialized knowledge in virtual and augmented reality.'}
            </p>
          </div>
        </div>
        <div className="mx-auto grid gap-6 sm:grid-cols-1 lg:grid-cols-2 mt-8 max-w-6xl w-full">
          {education.map((edu, index) => (
            <Card key={index} className="flex flex-col text-center items-center bg-secondary/30 border-primary/20 hover:border-primary transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <CardHeader className="flex flex-col items-center gap-4">
                <GraduationCap className="h-10 w-10 text-primary" />
                <div className="grid gap-1">
                  <CardTitle className="font-headline text-accent">{edu.institution}</CardTitle>
                  <CardDescription className="text-sm">{edu.degree} ({edu.period})</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{edu.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
