'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Download, Eye, X, ExternalLink } from 'lucide-react';

interface ResumePreviewProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  onClick?: () => void;
  resumeUrl?: string; // Add prop for dynamic resume URL
}

export function ResumePreview({ 
  children, 
  className, 
  variant = 'default',
  size = 'default',
  onClick,
  resumeUrl
}: ResumePreviewProps) {
  const [isOpen, setIsOpen] = useState(false);


  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && onClick) {
      onClick();
    }
    const root = document.documentElement;
    if (open) {
      // Disable page scroll while viewer is open
      root.style.overflow = 'hidden';
    } else {
      // Re-enable page scroll on close
      root.style.overflow = '';
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = resumeUrl || '/resume.pdf';
    link.download = 'resume.pdf';
    link.click();
  };

  const handleOpenInNewTab = () => {
    window.open(resumeUrl || '/resume.pdf', '_blank');
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button 
          variant={variant} 
          size={size} 
          className={className}
        >
          {children}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-2 pr-12">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">Resume Preview</DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenInNewTab}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open in New Tab
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-hidden">
          {resumeUrl ? (
            <iframe
              src={`${resumeUrl}#toolbar=0&navpanes=0&scrollbar=0`}
              className="w-full h-[calc(90vh-80px)] border-0"
              title="Resume Preview"
              onError={() => {
                // Fallback: if iframe fails, show download link
                console.warn('Failed to load PDF in iframe, falling back to download');
              }}
            />
          ) : (
            <iframe
              src="/resume.pdf#toolbar=0&navpanes=0&scrollbar=0"
              className="w-full h-[calc(90vh-80px)] border-0"
              title="Resume Preview"
              onError={() => {
                // Fallback: if iframe fails, silently no-op
              }}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
