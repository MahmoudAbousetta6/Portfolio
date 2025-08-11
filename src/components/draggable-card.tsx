'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface DraggableCardProps {
  id: string;
  children: React.ReactNode;
  className?: string;
}

export function DraggableCard({ id, children, className = '' }: DraggableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? 'none' : transition || 'transform 0.3s ease',
    opacity: isDragging ? 0.9 : 1,
    zIndex: isDragging ? 1000 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group cursor-grab active:cursor-grabbing ${className} ${isDragging ? 'shadow-2xl' : ''}`}
      data-sortable-id={id}
      {...attributes}
      {...listeners}
    >
      {/* Card Content - now draggable but with activation constraints */}
      <div className={`${isDragging ? 'pointer-events-none' : ''}`}>
        {children}
      </div>
    </div>
  );
}
