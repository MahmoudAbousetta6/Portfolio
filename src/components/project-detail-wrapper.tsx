'use client';

import { ProjectDetail } from "./project-detail";

interface ProjectDetailWrapperProps {
  project: any;
}

export function ProjectDetailWrapper({ project }: ProjectDetailWrapperProps) {
  return <ProjectDetail project={project} />;
}
