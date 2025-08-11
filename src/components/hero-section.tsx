
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function HeroSection({ content: hero, sectionTitles }: { content: any; sectionTitles?: any }) {

  if (!hero) return null;

  return (
    <section className="w-full min-h-screen flex items-center py-12 md:py-16 lg:py-20 border-b border-primary/20 bg-card">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid gap-8 lg:grid-cols-2 items-center justify-items-center max-w-6xl mx-auto w-full">
          <div className="flex flex-col items-center lg:items-start justify-center space-y-4 text-center lg:text-left">
            <div className="space-y-4">
              <p className="text-primary font-semibold tracking-wider uppercase">
                {sectionTitles?.hero || hero.title}
              </p>
              <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl xl:text-7xl/none font-headline uppercase text-accent">
                {hero.name}
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                {hero.description}
              </p>
            </div>
            <div className="flex flex-col gap-2 min-[400px]:flex-row">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground shadow-lg shadow-primary/30">
                <Link href="#contact">Get in Touch</Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="bg-secondary/50 hover:bg-secondary/80 border border-secondary">
                <Link href="#projects">View My Work</Link>
              </Button>
            </div>
          </div>
          <div className="relative">
            <img
              src={hero.imageUrl}
              alt="Hero"
              data-ai-hint={hero.imageHint}
              className="mx-auto aspect-square overflow-hidden rounded-full object-cover w-full max-w-[300px] sm:max-w-[400px] lg:order-last border-4 border-primary shadow-[0_0_20px_theme(colors.primary)]"
            />
            <div className="absolute inset-0 rounded-full bg-gradient-to-br to-transparent"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
