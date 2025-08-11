'use client';

import { ThemeProvider as Provider } from '@/contexts/theme-context';

export function ThemeProvider({ children, initialTheme }: { children: React.ReactNode; initialTheme?: 'light' | 'dark' | 'system' }) {
  return <Provider initialTheme={initialTheme}>{children}</Provider>;
}
