

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, Rocket, Download, LayoutDashboard, Eye } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useVisibility } from '@/contexts/visibility-context';
import { ThemeToggle } from '@/components/theme-toggle';
import { ResumePreview } from '@/components/resume-preview';
import { useActiveSection } from '@/hooks/use-active-section';

const defaultNavLinks = [
  { href: '#bio', label: 'Bio', key: 'bio' },
  { href: '#education', label: 'Education', key: 'education' },
  { href: '#projects', label: 'Projects', key: 'projects' },
  { href: '#tech-stack', label: 'Tech Stack', key: 'techStack' },
  { href: '#awards', label: 'Awards', key: 'awards' },
  { href: '#events', label: 'Events', key: 'events' },
  { href: '#contact', label: 'Contact', key: 'contact' },
];

const isDevelopment = process.env.NODE_ENV === 'development';

interface HeaderProps {
  visibility?: {
    bio?: boolean;
    education?: boolean;
    projects?: boolean;
    techStack?: boolean;
    awards?: boolean;
    events?: boolean;
    contact?: boolean;
  };
  sectionNames?: {
    bio?: string;
    education?: string;
    projects?: string;
    techStack?: string;
    awards?: string;
    events?: string;
    contact?: string;
  };
  headerButtons?: {
    siteTitle?: string;
    resumeButton?: string;
    resumeButtonMobile?: string;
    dashboardButton?: string;
  };
  navigationOrder?: string[];
  siteSettings?: {
    pageTitle?: string;
    faviconUrl?: string;
    headerLogoUrl?: string;
    resumeUrl?: string;
  };
}

export function Header({ visibility, sectionNames, headerButtons, navigationOrder, siteSettings }: HeaderProps = {}) {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const pathname = usePathname();
  const { visibility: contextVisibility, sectionNames: contextSectionNames, navigationOrder: contextNavigationOrder } = useVisibility();
  const activeSection = useActiveSection();

  // Use context visibility if available, otherwise fall back to prop visibility
  const effectiveVisibility = contextVisibility && Object.keys(contextVisibility).length > 0 
    ? contextVisibility 
    : visibility;

  // Use context section names if available, otherwise fall back to prop section names
  const effectiveSectionNames = contextSectionNames && Object.keys(contextSectionNames).length > 0
    ? contextSectionNames
    : sectionNames;

  // Use context navigation order if available, otherwise fall back to prop navigation order
  const effectiveNavigationOrder = contextNavigationOrder && contextNavigationOrder.length > 0
    ? contextNavigationOrder
    : navigationOrder;

  // Create navigation links with customizable names and order
  const createNavLinks = () => {
    const baseLinks = [
      { href: '#bio', label: 'Bio', key: 'bio' },
      { href: '#education', label: 'Education', key: 'education' },
      { href: '#projects', label: 'Projects', key: 'projects' },
      { href: '#tech-stack', label: 'Tech Stack', key: 'techStack' },
      { href: '#awards', label: 'Awards', key: 'awards' },
      { href: '#events', label: 'Events', key: 'events' },
      { href: '#contact', label: 'Contact', key: 'contact' },
    ];

    // If navigationOrder is provided, reorder the links
    if (effectiveNavigationOrder && effectiveNavigationOrder.length > 0) {
      const orderedLinks = effectiveNavigationOrder
        .map(sectionKey => baseLinks.find(link => link.key === sectionKey))
        .filter(Boolean) as typeof baseLinks;
      
      // Add any missing sections that weren't in the navigationOrder
      const missingLinks = baseLinks.filter(link => 
        !effectiveNavigationOrder.includes(link.key)
      );
      
      return [...orderedLinks, ...missingLinks];
    }

    return baseLinks;
  };

  const navLinks = createNavLinks()
    .filter(link => {
      if (!effectiveVisibility) return true; // Show all if no visibility settings
      return effectiveVisibility[link.key as keyof typeof effectiveVisibility] !== false;
    })
    .map(link => ({
      ...link,
      label: effectiveSectionNames?.[link.key as keyof typeof effectiveSectionNames] || link.label
    }));

  const getLinkHref = (href: string) => {
    if (href.startsWith('#') && pathname !== '/') {
      return `/${href}`;
    }
    return href;
  };

  // Handle scroll events
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Show header at the top of the page
      if (currentScrollY < 100) {
        setIsHeaderVisible(true);
        setLastScrollY(currentScrollY);
        return;
      }

      // Hide header when scrolling down, show when scrolling up
      if (currentScrollY > lastScrollY && isHeaderVisible) {
        setIsHeaderVisible(false);
      } else if (currentScrollY < lastScrollY && !isHeaderVisible) {
        setIsHeaderVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY, isHeaderVisible]);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 w-full border-b border-primary/20 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-transform duration-300 ease-in-out ${
      isHeaderVisible ? 'translate-y-0' : '-translate-y-full'
    }`}>
      <div className="container flex h-14 items-center">
        <div className="flex-1 flex justify-start">
           <Link href="/" className="flex items-center space-x-2">
            {siteSettings?.headerLogoUrl ? (
              <img 
                src={siteSettings.headerLogoUrl} 
                alt={headerButtons?.siteTitle || 'Logo'} 
                className="h-6 w-6 object-contain"
              />
            ) : (
              <Rocket className="h-6 w-6 text-primary" />
            )}
            <span className="font-bold font-headline text-accent">{headerButtons?.siteTitle || 'XR Portfolio'}</span>
          </Link>
        </div>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex flex-none justify-center">
          <div className="flex items-center space-x-6 text-sm font-medium">
            {navLinks.map((link) => {
              const isActive = activeSection === link.key;
              return (
                <Link
                  key={link.href}
                  href={getLinkHref(link.href)}
                  className={`transition-all duration-200 whitespace-nowrap relative group ${
                    isActive 
                      ? 'text-primary font-semibold' 
                      : 'text-muted-foreground hover:text-primary'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full animate-in slide-in-from-left-1 duration-200" />
                  )}
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary/20 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left" />
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Right Aligned Buttons */}
        <div className="flex flex-1 justify-end items-center gap-2 flex-nowrap">
            {isDevelopment && (
                 <Button asChild variant="outline" size="icon" className="h-8 w-8 hidden md:flex">
                     <Link href="/dashboard">
                        <LayoutDashboard className="h-4 w-4" />
                        <span className="sr-only">Dashboard</span>
                    </Link>
                 </Button>
            )}
            <div className="relative">
              <ThemeToggle />
            </div>
          <ResumePreview className="hidden md:flex bg-primary hover:bg-primary/80 text-primary-foreground shadow-lg shadow-primary/30" resumeUrl={siteSettings?.resumeUrl}>
            <Eye className="mr-2 h-4 w-4" />
            {headerButtons?.resumeButton || 'Resume'}
          </ResumePreview>
          
          {/* Mobile Menu */}
          <div className="flex md:hidden">
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                  <SheetTrigger asChild>
                  <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                  >
                      <Menu className="h-4 w-4" />
                      <span className="sr-only">Toggle Menu</span>
                  </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="pr-0 bg-background border-r-primary/20">
                  <div className="sr-only">
                      <SheetTitle>Navigation Menu</SheetTitle>
                  </div>
                  <div className="flex flex-col h-full">
                    {/* Logo Section */}
                    <div className="px-6 py-4 border-b border-primary/20">
                      <Link href="/" className="flex items-center space-x-2" onClick={() => setIsSheetOpen(false)}>
                        {siteSettings?.headerLogoUrl ? (
                          <img 
                            src={siteSettings.headerLogoUrl} 
                            alt={headerButtons?.siteTitle || 'Logo'} 
                            className="h-6 w-6 object-contain"
                          />
                        ) : (
                          <Rocket className="h-6 w-6 text-primary" />
                        )}
                        <span className="font-bold font-headline text-accent">{headerButtons?.siteTitle || 'XR Portfolio'}</span>
                      </Link>
                    </div>
                    
                    {/* Navigation Section */}
                    <div className="flex-1 px-6 py-6">
                      <div className="flex flex-col space-y-4">
                        {navLinks.map((link) => {
                          const isActive = activeSection === link.key;
                          return (
                            <Link
                              key={link.href}
                              href={getLinkHref(link.href)}
                              onClick={() => setIsSheetOpen(false)}
                              className={`transition-all duration-200 relative group py-2 ${
                                isActive 
                                  ? 'text-primary font-semibold' 
                                  : 'text-muted-foreground hover:text-primary'
                              }`}
                            >
                              {link.label}
                              {isActive && (
                                <span className="absolute -left-6 top-1/2 -translate-y-1/2 w-1 h-4 bg-primary rounded-full animate-in slide-in-from-left-1 duration-200" />
                              )}
                            </Link>
                          );
                        })}
                      </div>
                      
                      {/* Development Dashboard */}
                      {isDevelopment && (
                        <div className="mt-8 pt-6 border-t border-primary/20">
                          <Button asChild variant="outline" className="w-full">
                            <Link href="/dashboard" onClick={() => setIsSheetOpen(false)}>
                              <LayoutDashboard className="mr-2 h-4 w-4" />
                              {headerButtons?.dashboardButton || 'Dashboard'}
                            </Link>
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {/* Resume Button Section */}
                    <div className="px-6 py-4 border-t border-primary/20">
                      <ResumePreview className="w-full bg-primary hover:bg-primary/80 text-primary-foreground shadow-lg shadow-primary/30" onClick={() => setIsSheetOpen(false)} resumeUrl={siteSettings?.resumeUrl}>
                        <Eye className="mr-2 h-4 w-4" />
                        {headerButtons?.resumeButtonMobile || 'View Resume'}
                      </ResumePreview>
                    </div>
                  </div>
                  </SheetContent>
              </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
