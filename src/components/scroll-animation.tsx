'use client';

import { useEffect } from 'react';

export function ScrollAnimation() {
  useEffect(() => {
    // Enhanced smooth scrolling with easing
    const smoothScrollTo = (target: Element) => {
      const targetPosition = target.offsetTop;
      const startPosition = window.pageYOffset;
      const distance = targetPosition - startPosition;
      const duration = 800; // Reduced to 800ms for smoother feel
      let start: number | null = null;

      const animation = (currentTime: number) => {
        if (start === null) start = currentTime;
        const timeElapsed = currentTime - start;
        const run = easeInOutCubic(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
      };

      requestAnimationFrame(animation);
    };

    // Easing function for smooth animation
    const easeInOutCubic = (t: number, b: number, c: number, d: number) => {
      t /= d / 2;
      if (t < 1) return c / 2 * t * t * t + b;
      t -= 2;
      return c / 2 * (t * t * t + 2) + b;
    };

    // Handle navigation link clicks
    const handleNavClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a');
      if (link && link.getAttribute('href')?.startsWith('#')) {
        e.preventDefault();
        const targetId = link.getAttribute('href')?.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          smoothScrollTo(targetElement);
        }
      }
    };

    // Improved wheel event handling
    let isScrolling = false;
    let scrollTimeout: NodeJS.Timeout;
    
    const handleWheel = (e: WheelEvent) => {
      // Clear existing timeout
      clearTimeout(scrollTimeout);
      
      // If already scrolling, ignore
      if (isScrolling) {
        e.preventDefault();
        return;
      }

      // Only handle significant scroll movements
      if (Math.abs(e.deltaY) < 50) return;

      e.preventDefault();
      isScrolling = true;

      const currentSection = getCurrentSection();
      const direction = e.deltaY > 0 ? 1 : -1;
      const nextSection = getNextSection(currentSection, direction);

      if (nextSection) {
        smoothScrollTo(nextSection);
      }

      // Reset scrolling state after animation
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
      }, 1000);
    };

    const getCurrentSection = () => {
      const sections = document.querySelectorAll('section');
      const scrollPosition = window.pageYOffset + window.innerHeight / 3;
      
      for (let i = 0; i < sections.length; i++) {
        const section = sections[i] as HTMLElement;
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition <= sectionBottom) {
          return section;
        }
      }
      return sections[0] as HTMLElement;
    };

    const getNextSection = (currentSection: HTMLElement, direction: number) => {
      const sections = Array.from(document.querySelectorAll('section'));
      const currentIndex = sections.indexOf(currentSection);
      const nextIndex = currentIndex + direction;
      
      if (nextIndex >= 0 && nextIndex < sections.length) {
        return sections[nextIndex] as HTMLElement;
      }
      return null;
    };

    // Add event listeners with better options
    document.addEventListener('click', handleNavClick, { passive: false });
    document.addEventListener('wheel', handleWheel, { passive: false });

    // Cleanup
    return () => {
      document.removeEventListener('click', handleNavClick);
      document.removeEventListener('wheel', handleWheel);
      clearTimeout(scrollTimeout);
    };
  }, []);

  return null;
}
