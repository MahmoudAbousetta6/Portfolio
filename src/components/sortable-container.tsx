'use client';

import React from 'react';
import {
  DndContext,
  closestCenter,
  MouseSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface SortableContainerProps {
  items: string[];
  onReorder: (newOrder: string[]) => void;
  children: React.ReactNode;
}

export function SortableContainer({ items, onReorder, children }: SortableContainerProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        delay: 300, // 300ms delay before drag starts
        tolerance: 8, // 8px movement tolerance
      },
    })
  );

  function handleDragStart(event: DragStartEvent) {
    // Add smooth transition class to all items
    const sortableItems = document.querySelectorAll('[data-sortable-id]');
    sortableItems.forEach(item => {
      (item as HTMLElement).style.transition = 'transform 0.3s ease, opacity 0.2s ease';
    });

    // Add dragging state to the active item
    const activeElement = document.querySelector(`[data-sortable-id="${event.active.id}"]`) as HTMLElement;
    if (activeElement) {
      activeElement.classList.add('dragging');
      activeElement.style.zIndex = '1000';
      activeElement.style.transform = 'rotate(2deg) scale(1.02)';
      activeElement.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    
    if (active.id !== over?.id) {
      const activeElement = document.querySelector(`[data-sortable-id="${active.id}"]`) as HTMLElement;
      const overElement = document.querySelector(`[data-sortable-id="${over?.id}"]`) as HTMLElement;
      
      if (activeElement && overElement) {
        const activeRect = activeElement.getBoundingClientRect();
        const overRect = overElement.getBoundingClientRect();
        
        // Check if dragging element is over the center of the target element
        const activeCenter = activeRect.top + activeRect.height / 2;
        const overCenter = overRect.top + overRect.height / 2;
        
        // If dragging element is over the center area of target element (more sensitive)
        if (Math.abs(activeCenter - overCenter) < overRect.height / 2) {
          // Add visual feedback for potential swap
          overElement.classList.add('swap-target');
          overElement.style.transform = 'scale(1.05)';
          overElement.style.transition = 'transform 0.2s ease';
        } else {
          overElement.classList.remove('swap-target');
          overElement.style.transform = 'scale(1)';
        }
      }
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    // Remove all visual feedback classes and styles
    const sortableItems = document.querySelectorAll('[data-sortable-id]');
    sortableItems.forEach(item => {
      item.classList.remove('dragging', 'swap-target');
      (item as HTMLElement).style.transform = '';
      (item as HTMLElement).style.zIndex = '';
      (item as HTMLElement).style.boxShadow = '';
      (item as HTMLElement).style.transition = 'transform 0.4s ease, opacity 0.3s ease';
    });

    if (active.id !== over?.id && Array.isArray(items)) {
      const oldIndex = items.indexOf(active.id as string);
      const newIndex = items.indexOf(over?.id as string);

      if (oldIndex !== -1 && newIndex !== -1) {
        // Add swap animation class to the container
        const container = document.querySelector('[data-sortable-container]');
        if (container) {
          container.classList.add('swapping');
          
          // Add individual card animations
          const activeElement = document.querySelector(`[data-sortable-id="${active.id}"]`);
          const overElement = document.querySelector(`[data-sortable-id="${over?.id}"]`);
          
          if (activeElement && overElement) {
            // Animate both cards to their new positions
            activeElement.classList.add('moving-to-new-position');
            overElement.classList.add('moving-to-new-position');
            
            // Remove animation classes after transition
            setTimeout(() => {
              activeElement.classList.remove('moving-to-new-position');
              overElement.classList.remove('moving-to-new-position');
              container.classList.remove('swapping');
            }, 400);
          }
        }

        // Create a new array with the swapped items
        const newOrder = [...items];
        const temp = newOrder[oldIndex];
        newOrder[oldIndex] = newOrder[newIndex];
        newOrder[newIndex] = temp;
        
        onReorder(newOrder);
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <div data-sortable-container className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {children}
        </div>
      </SortableContext>
    </DndContext>
  );
}
