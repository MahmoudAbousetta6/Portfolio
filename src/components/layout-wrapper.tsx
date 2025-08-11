'use client';

import { RealTimeIndicator } from './real-time-indicator';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
  return (
    <>
      <RealTimeIndicator />
      {children}
    </>
  );
}
