'use client';

import { useState, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProjectCard } from "@/components/project-card";

type ProjectsFilterProps = {
  projects: any[];
  categories: string[];
};

export function ProjectsFilter({ projects, categories }: ProjectsFilterProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Filter out hidden projects first
  const visibleProjects = useMemo(() => {
    return projects.filter((project: any) => project.visible !== false);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return visibleProjects.filter(project => {
      const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           project.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || project.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [visibleProjects, searchTerm, selectedCategory]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
  };

  const hasActiveFilters = searchTerm !== '' || selectedCategory !== 'All';

  return (
    <div className="space-y-4">
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedCategory === 'All' ? "default" : "secondary"}
          size="sm"
          onClick={() => setSelectedCategory('All')}
          className={cn(
            selectedCategory === 'All'
              ? "bg-primary hover:bg-primary/80 text-primary-foreground"
              : "bg-secondary/50 hover:bg-secondary/80 border border-secondary"
          )}
        >
          All ({visibleProjects.length})
        </Button>
        {categories.map(category => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "secondary"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className={cn(
              selectedCategory === category
                ? "bg-primary hover:bg-primary/80 text-primary-foreground"
                : "bg-secondary/50 hover:bg-secondary/80 border border-secondary"
            )}
          >
            {category} ({visibleProjects.filter(p => p.category === category).length})
          </Button>
        ))}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredProjects.length} of {visibleProjects.length} projects
        </p>
        {hasActiveFilters && (
          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
            <Filter className="mr-1 h-3 w-3" />
            Filtered
          </Badge>
        )}
      </div>

      {/* Filtered Projects Grid */}
      <div className="grid gap-8 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {filteredProjects.map((project: any, index: number) => (
          <ProjectCard key={index} {...project} />
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            {hasActiveFilters 
              ? "No projects match your current filters." 
              : "No projects found."
            }
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={clearFilters}
              className="mt-4"
            >
              Clear all filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
} 