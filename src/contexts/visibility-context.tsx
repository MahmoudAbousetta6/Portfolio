'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface VisibilityContextType {
  visibility: {
    bio?: boolean;
    education?: boolean;
    projects?: boolean;
    techStack?: boolean;
    awards?: boolean;
    events?: boolean;
    contact?: boolean;
  };
  sectionNames: {
    bio?: string;
    education?: string;
    projects?: string;
    techStack?: string;
    awards?: string;
    events?: string;
    contact?: string;
  };
  navigationOrder: string[];
  setVisibility: (visibility: any) => void;
  setSectionNames: (sectionNames: any) => void;
  setNavigationOrder: (navigationOrder: string[]) => void;
  updateVisibility: (section: string, value: boolean) => void;
  updateSectionName: (section: string, value: string) => void;
  updateNavigationOrder: (newOrder: string[]) => void;
}

const VisibilityContext = createContext<VisibilityContextType | undefined>(undefined);

export function VisibilityProvider({ children }: { children: React.ReactNode }) {
  const [visibility, setVisibility] = useState<any>({});
  const [sectionNames, setSectionNames] = useState<any>({});
  const [navigationOrder, setNavigationOrder] = useState<string[]>([]);

  const updateVisibility = (section: string, value: boolean) => {
    setVisibility((prev: any) => ({
      ...prev,
      [section]: value
    }));
  };

  const updateSectionName = (section: string, value: string) => {
    setSectionNames((prev: any) => ({
      ...prev,
      [section]: value
    }));
  };

  const updateNavigationOrder = (newOrder: string[]) => {
    setNavigationOrder(newOrder);
  };

  return (
    <VisibilityContext.Provider value={{ 
      visibility, 
      sectionNames,
      navigationOrder,
      setVisibility, 
      setSectionNames,
      setNavigationOrder,
      updateVisibility,
      updateSectionName,
      updateNavigationOrder
    }}>
      {children}
    </VisibilityContext.Provider>
  );
}

export function useVisibility() {
  const context = useContext(VisibilityContext);
  if (context === undefined) {
    throw new Error('useVisibility must be used within a VisibilityProvider');
  }
  return context;
} 