
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, Cuboid, Database, Gamepad, PenTool, View, Globe } from "lucide-react";
import React from 'react';

const techIcons: Record<string, React.ReactNode> = {
  "Unity": <Gamepad className="h-10 w-10 text-primary" />,
  "Unreal Engine": <Cuboid className="h-10 w-10 text-primary" />,
  "C# & C++": <Code className="h-10 w-10 text-primary" />,
  "VR/AR SDKs": <View className="h-10 w-10 text-primary" />,
  "Blender": <PenTool className="h-10 w-10 text-primary" />,
  "PlayCanvas": <Globe className="h-10 w-10 text-primary" />,
  "Firebase": <Database className="h-10 w-10 text-primary" />,
};


type TechSkill = { name: string; iconUrl?: string; visible?: boolean };

export function TechStackSection({ content: techSkills, sectionTitles }: { content: TechSkill[]; sectionTitles?: any }) {

  if (!techSkills || techSkills.length === 0) return null;

  return (
    <section id="tech-stack" className="w-full min-h-screen flex items-center py-12 md:py-16 lg:py-20 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-6 text-center max-w-4xl mx-auto w-full">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-accent uppercase">{sectionTitles?.techStack || 'My Tech Stack'}</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed px-4">
              {sectionTitles?.techStackSubtitle || 'The tools and technologies I use to bring immersive experiences to life.'}
            </p>
          </div>
        </div>
        <div className="mx-auto grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-8 max-w-6xl w-full">
          {techSkills.map((skill) => (
            <Card key={skill.name} className="flex flex-col items-center justify-center p-6 bg-secondary/30 border-primary/20 hover:border-primary transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <CardHeader className="p-0 mb-4">
                {skill.iconUrl ? (
                  <img src={skill.iconUrl} alt={skill.name} className="h-10 w-10 object-contain" />
                ) : (
                  techIcons[skill.name] || <Code className="h-10 w-10 text-primary" />
                )}
              </CardHeader>
              <CardContent className="p-0">
                <CardTitle className="text-lg font-medium text-center font-body text-foreground">{skill.name}</CardTitle>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
