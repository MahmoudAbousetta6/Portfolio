'use client';

import { useEffect } from 'react';

interface DynamicTitleProps {
  pageTitle?: string;
}

export function DynamicTitle({ pageTitle }: DynamicTitleProps) {
  useEffect(() => {
    if (pageTitle) {
      document.title = pageTitle;
    }
  }, [pageTitle]);

  return null;
}
