'use client';

import { useState, useEffect } from 'react';

export function useActiveSection() {
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        { id: 'bio', selector: '#bio' },
        { id: 'education', selector: '#education' },
        { id: 'projects', selector: '#projects' },
        { id: 'techStack', selector: '#tech-stack' },
        { id: 'awards', selector: '#awards' },
        { id: 'events', selector: '#events' },
        { id: 'contact', selector: '#contact' },
      ];

      const viewportHeight = window.innerHeight;
      const scrollTop = window.scrollY;
      const scrollBottom = scrollTop + viewportHeight;

      // Find the section with the most visible area
      let currentSection = '';
      let maxVisibleArea = 0;

      for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        const element = document.querySelector(section.selector);
        
        if (element) {
          const rect = element.getBoundingClientRect();
          const elementTop = rect.top + window.scrollY;
          const elementBottom = elementTop + rect.height;
          
          // Calculate visible area of this section
          const visibleTop = Math.max(elementTop, scrollTop);
          const visibleBottom = Math.min(elementBottom, scrollBottom);
          const visibleHeight = Math.max(0, visibleBottom - visibleTop);
          
          // If this section has more visible area, make it active
          if (visibleHeight > maxVisibleArea) {
            maxVisibleArea = visibleHeight;
            currentSection = section.id;
          }
        }
      }

      // If we're at the top of the page, set bio as active
      if (window.scrollY < 300) {
        currentSection = 'bio';
      }

      setActiveSection(currentSection);
    };

    // Initial check with a small delay to ensure DOM is ready
    const timer = setTimeout(handleScroll, 100);

    // Add scroll listener
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return activeSection;
}
