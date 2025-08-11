'use client';

import { useState, useEffect, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Save, Trash2, PlusCircle, Upload, Loader2 } from 'lucide-react';
import { updateContent, getContent } from '@/app/actions';
import { ImageCropperDialog } from '@/components/image-cropper';
import { useVisibility } from '@/contexts/visibility-context';
import { DraggableCard } from '@/components/draggable-card';
import { SortableContainer } from '@/components/sortable-container';
import { Badge } from '@/components/ui/badge';
import { DynamicTitle } from '@/components/dynamic-title';

const defaultNavLinks = [
  { href: '#bio', label: 'Bio', key: 'bio' },
  { href: '#education', label: 'Education', key: 'education' },
  { href: '#projects', label: 'Projects', key: 'projects' },
  { href: '#tech-stack', label: 'Tech Stack', key: 'techStack' },
  { href: '#awards', label: 'Awards', key: 'awards' },
  { href: '#events', label: 'Events', key: 'events' },
  { href: '#contact', label: 'Contact', key: 'contact' },
];

type CropInfo = {
    file: File;
    onComplete: (file: File) => void;
};

type PendingFile = {
    path: string; // e.g., "hero.imageUrl" or "projects.0.imageUrl"
    file: File;
    type: 'image' | 'video' | 'resume';
    localUrl: string; // For preview
    fileName: string; // Store the original file name
};

export default function DashboardPage() {
  const [content, setContent] = useState<any | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cropInfo, setCropInfo] = useState<CropInfo | null>(null);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [previewVisibility, setPreviewVisibility] = useState<any>(null);
  const [techStacksInputs, setTechStacksInputs] = useState<{ [key: string]: string }>({});
  const [videoUrlsInputs, setVideoUrlsInputs] = useState<{ [key: string]: string[] }>({});
  const [projectIds, setProjectIds] = useState<string[]>([]);

  const generateStableId = () => {
    try {
      // Prefer cryptographically-strong IDs when available in the browser
      if (typeof crypto !== 'undefined' && typeof (crypto as any).randomUUID === 'function') {
        return (crypto as any).randomUUID();
      }
    } catch {}
    // Fallback
    return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  };
  const { toast } = useToast();
  const { setVisibility, setSectionNames, updateVisibility: updateContextVisibility, updateSectionName: updateContextSectionName, updateNavigationOrder: updateContextNavigationOrder } = useVisibility();

  const fetchInitialContent = async () => {
    try {
      const fetchedContent = await getContent();
      setContent(fetchedContent);
      setPreviewVisibility(fetchedContent.visibility || {});
      setVisibility(fetchedContent.visibility || {});
      setSectionNames(fetchedContent.sectionNames || {});
      
      // Initialize navigation order in context
      if (fetchedContent.navigationOrder && fetchedContent.navigationOrder.length > 0) {
        updateContextNavigationOrder(fetchedContent.navigationOrder);
      }
      
      // Initialize tech stacks and video URLs inputs
      const techInputs: { [key: string]: string } = {};
      const videoInputs: { [key: string]: string[] } = {};
      if (fetchedContent.projects) {
        fetchedContent.projects.forEach((project: any, index: number) => {
          const key = `projects-${index}`;
          techInputs[key] = Array.isArray(project.techStacks) ? project.techStacks.join(', ') : '';
          videoInputs[key] = Array.isArray(project.videoUrls) ? project.videoUrls : [];
        });
        // Initialize stable IDs for projects to ensure consistent keys and DnD identities
        setProjectIds(fetchedContent.projects.map(() => generateStableId()));
      } else {
        setProjectIds([]);
      }
      setTechStacksInputs(techInputs);
      setVideoUrlsInputs(videoInputs);
    } catch (error) {
    }
  };

  useEffect(() => {
    setIsClient(true);
    fetchInitialContent();
  }, []);
  
  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>, path: string) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    // Handle multiple files for project images
    if (path.includes('images')) {
      const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
      if (imageFiles.length === 0) {
        toast({ title: "No Images Selected", description: "Please select image files only.", variant: "destructive" });
        return;
      }

             const addMultipleFilesToPending = (finalFiles: File[]) => {
         const newPendingFiles = pendingFiles.filter(pf => !pf.path.startsWith(path));
         
         const filesToAdd = finalFiles.map((file, index) => {
           const localUrl = URL.createObjectURL(file);
           return {
             path: `${path}[${index}]`,
             file: file,
             type: 'image' as const,
             localUrl,
             fileName: file.name
           };
         });

         setPendingFiles([...newPendingFiles, ...filesToAdd]);
         
         // Initialize the images array in content if it doesn't exist
         setContent((prevContent: any) => {
           const newContent = { ...prevContent };
           const projectIndex = path.match(/projects\[(\d+)\]/)?.[1];
           if (projectIndex && newContent.projects && newContent.projects[projectIndex]) {
             if (!newContent.projects[projectIndex].images) {
               newContent.projects[projectIndex].images = [];
             }
           }
           return newContent;
         });
       };

      addMultipleFilesToPending(imageFiles);
    } else {
      // Handle single file upload (existing logic)
      const file = files[0];
      const fileType = file.type.startsWith('image/') ? 'image' : (file.type.startsWith('video/') ? 'video' : 'unknown');
      if (fileType === 'unknown') {
          toast({ title: "Unsupported File", description: "Please select an image or video file.", variant: "destructive" });
          return;
      }
      
      const addFileToPending = (finalFile: File) => {
          const localUrl = URL.createObjectURL(finalFile);
          
          // Remove existing pending file for this path
          const newPendingFiles = pendingFiles.filter(pf => pf.path !== path);

          setPendingFiles([...newPendingFiles, { 
              path, 
              file: finalFile, 
              type: fileType as 'image' | 'video', 
              localUrl,
              fileName: finalFile.name
          }]);
      };
      
      // Only show cropper for the hero image, which is round
      if (fileType === 'image' && path === 'hero.imageUrl') {
        setCropInfo({ file, onComplete: addFileToPending });
      } else {
        addFileToPending(file);
      }
    }
    
    // Reset the file input value so the same file can be selected again
    event.target.value = '';
  };
  
    const handleResumeSelect = (event: ChangeEvent<HTMLInputElement>, path: string) => {
        const file = event.target.files?.[0];
        if (!file || file.type !== 'application/pdf') {
            toast({ title: 'Invalid File Type', description: 'Please select a PDF file for the resume.', variant: 'destructive'});
            return;
        }

        // Add resume to pending files instead of uploading immediately
        const localUrl = URL.createObjectURL(file);
        
        // Remove existing pending resume file
        const newPendingFiles = pendingFiles.filter(pf => pf.path !== path);
        
        setPendingFiles([...newPendingFiles, { 
            path: path, 
            file: file, 
            type: 'resume', 
            localUrl,
            fileName: file.name
        }]);
        
        toast({ 
            title: 'Resume Selected', 
            description: 'Resume will be uploaded when you save changes.' 
        });
        
        // Reset the file input value so the same file can be selected again
        event.target.value = '';
    };

  const onCropComplete = (croppedImageBlob: Blob) => {
    if (!cropInfo) return;

    const { file, onComplete } = cropInfo;
    const croppedFile = new File([croppedImageBlob], file.name, { type: file.type });
    onComplete(croppedFile);
    setCropInfo(null);
  };
  
  const handleUrlChange = (path: string, value: string) => {
    // If user pastes a URL, remove any pending file for this path
    setPendingFiles(prev => prev.filter(pf => pf.path !== path));
    
    // Update content directly with the new URL
    setContent((prevContent: any) => {
        const newContent = { ...prevContent };
        const keys = path.split('.').map(key => {
            const match = key.match(/(\w+)\[(\d+)\]/);
            return match ? [match[1], parseInt(match[2])] : key;
        }).flat();
        
        let current = newContent;
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            
            // Create the object/array if it doesn't exist
            if (current[key] === undefined) {
                // If the next key is a number, create an array, otherwise create an object
                const nextKey = keys[i + 1];
                if (typeof nextKey === 'number') {
                    current[key] = [];
                } else {
                    current[key] = {};
                }
            }
            
            current = current[key];
        }
        
        // Set the final value
        current[keys[keys.length - 1]] = value;
        return newContent;
    });
  };

  const handleInputChange = (section: string, field: string, value: any) => {
    setContent((prevContent: any) => {
        const newContent = { ...prevContent };
        
        // Create section if it doesn't exist
        if (!newContent[section]) {
            newContent[section] = {};
        }
        
        // Create field if it doesn't exist and set the value
        (newContent as any)[section][field] = value;
        
        return newContent;
    });

    // Update context for real-time header updates
    if (section === 'sectionNames') {
      updateContextSectionName(field, value);
    }
  };
  
  const handleNestedInputChange = (section: string, index: number, field: string, value: any) => {
    setContent((prevContent: any) => {
        const newContent = { ...prevContent };
        
        // Create section if it doesn't exist
        if (!newContent[section]) {
            newContent[section] = [];
        }
        
        // Create item at index if it doesn't exist
        if (!newContent[section][index]) {
            newContent[section][index] = {};
        }
        
        // Set the field value
        (newContent as any)[section][index][field] = value;
        
        return newContent;
    });
  };

  const handleTechSkillChange = (index: number, field: string, value: string | boolean) => {
    setContent((prevContent: any) => {
      if (!prevContent || !prevContent.techSkills) return prevContent;
      
      const newContent = { ...prevContent };
      newContent.techSkills[index] = { ...newContent.techSkills[index], [field]: value };
      return newContent;
    });
  };

  const handleVideoUrlChange = (projectIndex: number, videoIndex: number, value: string) => {
    const key = `projects-${projectIndex}`;
    
    setVideoUrlsInputs(prev => {
      const currentUrls = [...(prev[key] || [])];
      currentUrls[videoIndex] = value;
      const newState = { ...prev, [key]: currentUrls };
      
      return newState;
    });
  };

  const addVideoUrl = (projectIndex: number) => {
    const key = `projects-${projectIndex}`;
    setVideoUrlsInputs(prev => {
      const currentUrls = [...(prev[key] || [])];
      currentUrls.push('');
      return { ...prev, [key]: currentUrls };
    });
  };

  const removeVideoUrl = (projectIndex: number, videoIndex: number) => {
    const key = `projects-${projectIndex}`;
    setVideoUrlsInputs(prev => {
      const currentUrls = [...(prev[key] || [])];
      currentUrls.splice(videoIndex, 1);
      return { ...prev, [key]: currentUrls };
    });
  };

  const handleVisibilityChange = (section: string, value: boolean) => {
    // Update both content and preview visibility
    setContent((prevContent: any) => {
        const newContent = { ...prevContent };
        
        // Create visibility object if it doesn't exist
        if (!newContent.visibility) {
            newContent.visibility = {};
        }
        
        // Set the visibility value
        newContent.visibility[section] = value;
        
        return newContent;
    });

    // Update preview visibility for immediate effect
    setPreviewVisibility((prev: any) => ({
        ...prev,
        [section]: value
    }));

    // Update context visibility for real-time header updates
    updateContextVisibility(section, value);
  };

  const handleAddItem = (section: string) => {
    setContent((prevContent: any) => {
        if (!prevContent) {
            return prevContent;
        }
        
        const newContent = { ...prevContent };
        
        // Create section if it doesn't exist
        if (!newContent[section]) {
            newContent[section] = [];
        }
        
        const newItem = {
            projects: { title: "", subtitle: "", description: "", imageUrl: "/uploads/images/74e6e7e382d0ff5d7773ca9a87e6f6f8817a68a6.jpeg", imageHint: "", images: [] as string[], videoUrls: [] as string[], githubUrl: "#", demoUrl: "#", playStoreUrl: "#", appleStoreUrl: "#", category: "Game", techStacks: [], visible: true },
            education: { institution: "", degree: "", period: "", description: "", visible: true },
            awards: { title: "", issuer: "", period: "", description: "", visible: true },
            events: { name: "", topic: "", hostedBy: "", date: "", visible: true },
            techSkills: { name: "", visible: true }
        }[section as "projects" | "education" | "awards" | "events" | "techSkills"];
        
        if (newItem) {
            newContent[section] = [...newContent[section], newItem];
            
            // Initialize tech stacks input for new projects
            if (section === 'projects') {
                const newIndex = newContent[section].length - 1;
                const key = `projects-${newIndex}`;
                setTechStacksInputs(prev => ({
                    ...prev,
                    [key]: ''
                }));
                setVideoUrlsInputs(prev => ({
                    ...prev,
                    [key]: []
                }));
            }
        }
        
        return newContent;
    });
    // Maintain stable ID for newly added project
    if (section === 'projects') {
      setProjectIds(prev => [...prev, crypto.randomUUID()]);
    }
  };

  const handleRemoveItem = (section: string, index: number) => {
    setContent((prevContent: any) => {
        if (!prevContent) {
            return prevContent;
        }
        
        const newContent = { ...prevContent };
        
        if (newContent[section] && Array.isArray(newContent[section])) {
            newContent[section] = newContent[section].filter((_: any, i: number) => i !== index);
            
            // Update tech stacks inputs if removing a project
            if (section === 'projects') {
                const newTechInputs = { ...techStacksInputs };
                const newVideoInputs = { ...videoUrlsInputs };
                
                // Remove the tech stacks input for the removed project
                delete newTechInputs[`projects-${index}`];
                delete newVideoInputs[`projects-${index}`];
                
                // Renumber the remaining tech stacks inputs
                const remainingProjects = newContent[section];
                const updatedTechInputs: { [key: string]: string } = {};
                const updatedVideoInputs: { [key: string]: string[] } = {};
                
                remainingProjects.forEach((_: any, newIndex: number) => {
                    const oldKey = `projects-${newIndex >= index ? newIndex + 1 : newIndex}`;
                    const newKey = `projects-${newIndex}`;
                    
                    if (newTechInputs[oldKey] !== undefined) {
                        updatedTechInputs[newKey] = newTechInputs[oldKey];
                    }
                    if (newVideoInputs[oldKey] !== undefined) {
                        updatedVideoInputs[newKey] = newVideoInputs[oldKey];
                    }
                });
                
                setTechStacksInputs(updatedTechInputs);
                setVideoUrlsInputs(updatedVideoInputs);
            }
        }
        
        return newContent;
    });
    // Remove corresponding stable ID
    if (section === 'projects') {
      setProjectIds(prev => prev.filter((_, i) => i !== index));
    }
  };

  // Reorder functions for drag and drop
  const handleReorderProjects = (newOrder: string[]) => {
    // newOrder contains the new sequence of stable IDs
    const previousIds = projectIds;
    setContent((prevContent: any) => {
      if (!prevContent || !prevContent.projects) return prevContent;
      const newContent = { ...prevContent };
      const reorderedProjects = newOrder.map((id) => {
        const oldIndex = previousIds.indexOf(id);
        return newContent.projects[oldIndex];
      });
      newContent.projects = reorderedProjects;
      return newContent;
    });
    // Update the stable IDs to reflect the new order
    setProjectIds(newOrder);
    // Update tech stacks and video URL input states to match the new indices
    const updatedTechInputs: { [key: string]: string } = {};
    const updatedVideoInputs: { [key: string]: string[] } = {};
    newOrder.forEach((id, newIndex) => {
      const oldIndex = previousIds.indexOf(id);
      const oldKey = `projects-${oldIndex}`;
      const newKey = `projects-${newIndex}`;
      if (techStacksInputs[oldKey] !== undefined) {
        updatedTechInputs[newKey] = techStacksInputs[oldKey];
      }
      if (videoUrlsInputs[oldKey] !== undefined) {
        updatedVideoInputs[newKey] = videoUrlsInputs[oldKey];
      }
    });
    setTechStacksInputs(updatedTechInputs);
    setVideoUrlsInputs(updatedVideoInputs);
  };

  const handleReorderEducation = (newOrder: string[]) => {
    setContent((prevContent: any) => {
      if (!prevContent || !prevContent.education) return prevContent;
      
      const newContent = { ...prevContent };
      const reorderedEducation = newOrder.map(id => {
        const index = parseInt(id.replace('education-', ''));
        return newContent.education[index];
      });
      
      newContent.education = reorderedEducation;
      return newContent;
    });
  };

  const handleReorderAwards = (newOrder: string[]) => {
    setContent((prevContent: any) => {
      if (!prevContent || !prevContent.awards) return prevContent;
      
      const newContent = { ...prevContent };
      const reorderedAwards = newOrder.map(id => {
        const index = parseInt(id.replace('award-', ''));
        return newContent.awards[index];
      });
      
      newContent.awards = reorderedAwards;
      return newContent;
    });
  };

  const handleReorderEvents = (newOrder: string[]) => {
    setContent((prevContent: any) => {
      if (!prevContent || !prevContent.events) return prevContent;
      
      const newContent = { ...prevContent };
      const reorderedEvents = newOrder.map(id => {
        const index = parseInt(id.replace('event-', ''));
        return newContent.events[index];
      });
      
      newContent.events = reorderedEvents;
      return newContent;
    });
  };

  const handleReorderTechSkills = (newOrder: string[]) => {
    setContent((prevContent: any) => {
      if (!prevContent || !prevContent.techSkills) return prevContent;
      
      const newContent = { ...prevContent };
      const reorderedTechSkills = newOrder.map(id => {
        const index = parseInt(id.replace('techSkill-', ''));
        return newContent.techSkills[index];
      });
      
      newContent.techSkills = reorderedTechSkills;
      return newContent;
    });
  };

  const handleReorderNavigation = (newOrder: string[]) => {
    setContent((prevContent: any) => {
      const newContent = { ...prevContent };
      // Map the nav-{index} IDs back to the actual section keys using the current navigation order
      const currentOrder = newContent.navigationOrder || ['bio', 'education', 'projects', 'techStack', 'awards', 'events', 'contact'];
      newContent.navigationOrder = newOrder.map(id => {
        const index = parseInt(id.replace('nav-', ''));
        return currentOrder[index];
      });
      return newContent;
    });
    
    // Update context for real-time header updates
    const currentOrder = content.navigationOrder || ['bio', 'education', 'projects', 'techStack', 'awards', 'events', 'contact'];
    const mappedOrder = newOrder.map(id => {
      const index = parseInt(id.replace('nav-', ''));
      return currentOrder[index];
    });
    updateContextNavigationOrder(mappedOrder);
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    let updatedContent = { ...content }; // Use spread operator instead of JSON.parse/stringify

    try {
        // Ensure critical defaults are present before persisting
        if (!updatedContent.siteSettings) updatedContent.siteSettings = {};
        if (!updatedContent.siteSettings.defaultTheme) {
          updatedContent.siteSettings.defaultTheme = 'system';
        }
        if (!updatedContent.emailSettings) updatedContent.emailSettings = {};
        if (updatedContent.emailSettings.autoReplyEnabled === undefined) {
          updatedContent.emailSettings.autoReplyEnabled = true;
        }

        if (pendingFiles.length > 0) {
            toast({ title: `Uploading ${pendingFiles.length} file(s)...`, description: "Please wait, this may take a moment." });

            const uploadPromises = pendingFiles.map(async (pendingFile) => {
                const formData = new FormData();
                formData.append('file', pendingFile.file);
                formData.append('type', pendingFile.type);
                
                // Add replacement flag for hero images and resumes
                if (pendingFile.path === 'hero.imageUrl' || pendingFile.type === 'resume') {
                    formData.append('isReplacement', 'true');
                }

                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                const result = await response.json();
                if (!response.ok) {
                    const errorMessage = result.error || result.details || `Failed to upload ${pendingFile.file.name}`;
                    throw new Error(errorMessage);
                }
                return { path: pendingFile.path, url: result.path };
            });

            const uploadedFiles = await Promise.all(uploadPromises);

            // Update content with new URLs
            uploadedFiles.forEach(({ path, url }) => {
                if (path === 'resume') {
                    // Handle resume file - store the URL in the content for the ResumePreview component to use
                    if (!updatedContent.siteSettings) updatedContent.siteSettings = {};
                    updatedContent.siteSettings.resumeUrl = url;
                } else {
                    // Handle other files with nested structure
                    const keys = path.split('.').map(key => {
                        const match = key.match(/(\w+)\[(\d+)\]/);
                        return match ? [match[1], parseInt(match[2])] : key;
                    }).flat();

                    let current = updatedContent;
                    for (let i = 0; i < keys.length - 1; i++) {
                        const key = keys[i];
                        current = current[key];
                    }
                    current[keys[keys.length - 1]] = url;
                }
            });

            // Handle multiple image uploads for projects
            const projectImageUploads = uploadedFiles.filter(({ path }) => path.includes('images['));
            if (projectImageUploads.length > 0) {
                // Ensure projects array exists
                if (!updatedContent.projects) {
                    updatedContent.projects = [];
                }
                
                // Group by project index
                const projectImages: { [key: string]: string[] } = {};
                projectImageUploads.forEach(({ path, url }) => {
                    const match = path.match(/projects\[(\d+)\]\.images\[(\d+)\]/);
                    if (match) {
                        const projectIndex = match[1];
                        const imageIndex = parseInt(match[2]);
                        if (!projectImages[projectIndex]) {
                            projectImages[projectIndex] = [];
                        }
                        projectImages[projectIndex][imageIndex] = url;
                    }
                });

                // Update the images arrays in content
                Object.entries(projectImages).forEach(([projectIndex, urls]) => {
                    const index = parseInt(projectIndex);
                    if (!updatedContent.projects[index]) {
                        updatedContent.projects[index] = {};
                    }
                    // Ensure images array exists and filter out empty entries
                    updatedContent.projects[index].images = urls.filter(url => url && url.trim() !== ''); // Remove empty entries
                });
            }

            setPendingFiles([]); // Clear pending files after upload
        }

        // Process video URLs from the state (moved outside the pendingFiles block)
        
        Object.entries(videoUrlsInputs).forEach(([key, urls]) => {
            const match = key.match(/projects-(\d+)/);
            if (match) {
                const projectIndex = parseInt(match[1]);
                if (!updatedContent.projects[projectIndex]) {
                    updatedContent.projects[projectIndex] = {};
                }
                // Filter out empty URLs and update the project
                const filteredUrls = urls.filter(url => url && url.trim() !== '');
                
                updatedContent.projects[projectIndex].videoUrls = filteredUrls;
                
            }
        });
        
        // Final check of all projects after video URL processing
        

        const jsonString = JSON.stringify(updatedContent, null, 2);
        
        
        const result = await updateContent(jsonString);

        if (result.success) {
            toast({
                title: "Success!",
                description: "Your changes have been saved and are now live."
            });
            // Refetch content to ensure consistency
            const fetchedContent = await getContent();
            setContent(fetchedContent);
            setPreviewVisibility(fetchedContent.visibility || {});
            setVisibility(fetchedContent.visibility || {});
            setSectionNames(fetchedContent.sectionNames || {});
            
            // Reinitialize video URLs inputs after refetching
            const videoInputs: { [key: string]: string[] } = {};
            if (fetchedContent.projects) {
                fetchedContent.projects.forEach((project: any, index: number) => {
                    const key = `projects-${index}`;
                    videoInputs[key] = Array.isArray(project.videoUrls) ? project.videoUrls : [];
                });
            }
            setVideoUrlsInputs(videoInputs);
        } else {
            throw new Error(result.message);
        }
    } catch (error: any) {
        toast({
            title: "Error",
            description: error.message,
            variant: "destructive"
        });
    } finally {
        setIsSaving(false);
    }
  };
  
  const resetChanges = () => {
    fetchInitialContent();
    setPendingFiles([]); // Clear all pending files
    toast({ title: "Changes Reset", description: "The content has been reset to its last saved state." });
  }
  
  const getFileUrlAndType = (path: string): { url: string; type: 'image' | 'video' | 'resume' | 'unknown'; fileName?: string } => {
    const pendingFile = pendingFiles.find(pf => pf.path === path);
    if (pendingFile) {
        return { url: pendingFile.localUrl, type: pendingFile.type, fileName: pendingFile.fileName };
    }
    
    // Handle resume path specially - check database content first, then fallback to hardcoded path
    if (path === 'resume') {
        const resumeUrl = content?.siteSettings?.resumeUrl;
        return { url: resumeUrl || "/resume.pdf", type: 'resume' };
    }
    
    const keys = path.split('.').map(key => {
        const match = key.match(/(\w+)\[(\d+)\]/);
        return match ? [match[1], parseInt(match[2])] : key;
    }).flat();

    let current = content;
    for (const key of keys) {
        if (!current) return { url: "", type: 'unknown' };
        current = current[key];
    }
    const url = current || "";
    const isVideo = typeof url === 'string' && (url.includes('.mp4') || url.includes('.webm') || url.includes('.mov') || url.includes('videoplayback'));
    return { url, type: isVideo ? 'video' : 'image' };
  }

  if (!isClient || !content) {
    return (
        <div className="container mx-auto py-12 px-4 md:px-6 max-w-7xl">
            <h1 className="text-4xl font-bold font-headline text-accent uppercase">Dashboard</h1>
            <p className="text-muted-foreground my-8 max-w-2xl">Loading content...</p>
        </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4 md:px-6 max-w-7xl">
      <DynamicTitle pageTitle={content.siteSettings?.pageTitle} />
       {cropInfo && (
            <ImageCropperDialog
                key={cropInfo.file.name + cropInfo.file.lastModified} // Force re-render for new files
                imageSrc={URL.createObjectURL(cropInfo.file)}
                onCropComplete={onCropComplete}
                onClose={() => setCropInfo(null)}
            />
        )}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-4xl font-bold font-headline text-accent uppercase">Dashboard</h1>
                  <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleSaveChanges} disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 animate-spin"/> : <Save className="mr-2"/>}
                {isSaving ? 'Saving...' : 'Save & Publish'}
            </Button>
            <Button onClick={resetChanges} variant="destructive" disabled={isSaving}>Reset Pending Changes</Button>
        </div>
      </div>
      <p className="text-muted-foreground mb-8 max-w-2xl">
        Welcome to your content dashboard. Modify the fields below and click "Save & Publish" when you're done. 
        Your changes will be live immediately.
      </p>
      
      {/* Resume Section */}
        <DashboardSection title="Resume/CV">
            <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3">
                <CardHeader>
                    <CardTitle className="text-lg font-body text-foreground">Upload Your Resume</CardTitle>
                </CardHeader>
                <CardContent>
                    <FormItem label="Resume (PDF only)">
                        <FileUpload 
                            id="resume-upload"
                            path="resume"
                            fileData={getFileUrlAndType('resume')}
                            onFileSelect={handleResumeSelect}
                            onUrlChange={handleUrlChange}
                            showPreview={false}
                            fileName={getFileUrlAndType('resume').fileName}
                        />
                        <p className="text-xs text-muted-foreground mt-2">
                            This will replace the `resume.pdf` file linked in your site's header.
                        </p>
                    </FormItem>
                </CardContent>
            </Card>
        </DashboardSection>

      {/* Header & Navigation Section */}
      <DashboardSection title="Header & Navigation">
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Header and Navigation Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize your site title, header buttons, and navigation menu items. The navigation order reflects the section order on your website.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Browser Tab and Logo Settings */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Browser Tab & Logo Settings</h4>
              <div className="grid gap-4 md:grid-cols-2">
                <FormItem label="Page Title (Browser Tab)">
                  <Input 
                    value={content.siteSettings?.pageTitle || 'Mahmoud Abousetta - XR Portfolio'} 
                    onChange={e => handleInputChange('siteSettings', 'pageTitle', e.target.value)} 
                    placeholder="Mahmoud Abousetta - XR Portfolio"
                  />
                </FormItem>
                <FormItem label="Favicon (Browser Tab Icon)">
                  <FileUpload 
                    id="favicon-upload"
                    path="siteSettings.faviconUrl"
                    fileData={getFileUrlAndType('siteSettings.faviconUrl')}
                    onFileSelect={handleFileSelect}
                    onUrlChange={handleUrlChange}
                    showPreview={true}
                    fileName={getFileUrlAndType('siteSettings.faviconUrl').fileName}
                  />
                </FormItem>
                <FormItem label="Header Logo">
                  <FileUpload 
                    id="header-logo-upload"
                    path="siteSettings.headerLogoUrl"
                    fileData={getFileUrlAndType('siteSettings.headerLogoUrl')}
                    onFileSelect={handleFileSelect}
                    onUrlChange={handleUrlChange}
                    showPreview={true}
                    fileName={getFileUrlAndType('siteSettings.headerLogoUrl').fileName}
                  />
                </FormItem>
              </div>
            </div>

            {/* Site Title and Main Buttons */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Site Title & Main Buttons</h4>
              <div className="grid gap-4 md:grid-cols-2">
                <FormItem label="Site Title">
                  <Input 
                    value={content.headerButtons?.siteTitle || 'XR Portfolio'} 
                    onChange={e => handleInputChange('headerButtons', 'siteTitle', e.target.value)} 
                    placeholder="XR Portfolio"
                  />
                </FormItem>
                <FormItem label="Resume Button (Desktop)">
                  <Input 
                    value={content.headerButtons?.resumeButton || 'Resume'} 
                    onChange={e => handleInputChange('headerButtons', 'resumeButton', e.target.value)} 
                    placeholder="Resume"
                  />
                </FormItem>
                <FormItem label="Resume Button (Mobile)">
                  <Input 
                    value={content.headerButtons?.resumeButtonMobile || 'Download Resume'} 
                    onChange={e => handleInputChange('headerButtons', 'resumeButtonMobile', e.target.value)} 
                    placeholder="Download Resume"
                  />
                </FormItem>
                <FormItem label="Dashboard Button">
                  <Input 
                    value={content.headerButtons?.dashboardButton || 'Dashboard'} 
                    onChange={e => handleInputChange('headerButtons', 'dashboardButton', e.target.value)} 
                    placeholder="Dashboard"
                  />
                </FormItem>
              </div>
            </div>

            {/* Navigation Menu Items */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Navigation Menu Items</h4>
              <p className="text-xs text-muted-foreground mb-3">
                These names appear in the header navigation. The order matches your section order on the website.
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <FormItem label="Bio Section Name">
                  <Input 
                    value={content.sectionNames?.bio || 'Bio'} 
                    onChange={e => handleInputChange('sectionNames', 'bio', e.target.value)} 
                    placeholder="Bio"
                  />
                </FormItem>
                <FormItem label="Education Section Name">
                  <Input 
                    value={content.sectionNames?.education || 'Education'} 
                    onChange={e => handleInputChange('sectionNames', 'education', e.target.value)} 
                    placeholder="Education"
                  />
                </FormItem>
                <FormItem label="Projects Section Name">
                  <Input 
                    value={content.sectionNames?.projects || 'Projects'} 
                    onChange={e => handleInputChange('sectionNames', 'projects', e.target.value)} 
                    placeholder="Projects"
                  />
                </FormItem>
                <FormItem label="Tech Stack Section Name">
                  <Input 
                    value={content.sectionNames?.techStack || 'Tech Stack'} 
                    onChange={e => handleInputChange('sectionNames', 'techStack', e.target.value)} 
                    placeholder="Tech Stack"
                  />
                </FormItem>
                <FormItem label="Awards Section Name">
                  <Input 
                    value={content.sectionNames?.awards || 'Awards'} 
                    onChange={e => handleInputChange('sectionNames', 'awards', e.target.value)} 
                    placeholder="Awards"
                  />
                </FormItem>
                <FormItem label="Events Section Name">
                  <Input 
                    value={content.sectionNames?.events || 'Events'} 
                    onChange={e => handleInputChange('sectionNames', 'events', e.target.value)} 
                    placeholder="Events"
                  />
                </FormItem>
                <FormItem label="Contact Section Name">
                  <Input 
                    value={content.sectionNames?.contact || 'Contact'} 
                    onChange={e => handleInputChange('sectionNames', 'contact', e.target.value)} 
                    placeholder="Contact"
                  />
                </FormItem>
              </div>
            </div>

            {/* Navigation Order Control */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Navigation Order</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Drag and drop to reorder the navigation items. The order will be reflected on your website.
              </p>
              <SortableContainer 
                items={(content.navigationOrder || ['bio', 'education', 'projects', 'techStack', 'awards', 'events', 'contact']).map((_: any, index: number) => `nav-${index}`)}
                onReorder={handleReorderNavigation}
              >
                {(content.navigationOrder || ['bio', 'education', 'projects', 'techStack', 'awards', 'events', 'contact']).map((sectionKey: string, index: number) => {
                  const sectionNames = {
                    bio: content.sectionNames?.bio || 'Bio',
                    education: content.sectionNames?.education || 'Education',
                    projects: content.sectionNames?.projects || 'Projects',
                    techStack: content.sectionNames?.techStack || 'Tech Stack',
                    awards: content.sectionNames?.awards || 'Awards',
                    events: content.sectionNames?.events || 'Events',
                    contact: content.sectionNames?.contact || 'Contact'
                  };
                  
                  const isVisible = previewVisibility?.[sectionKey] !== false;
                  
                  return (
                    <DraggableCard key={`nav-${index}`} id={`nav-${index}`}>
                      <Card className="h-full">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className="w-3 h-3 rounded-full bg-primary"></div>
                              <CardTitle className="text-sm font-medium">
                                {sectionNames[sectionKey as keyof typeof sectionNames]}
                              </CardTitle>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant={isVisible ? "default" : "secondary"} className="text-xs">
                                {isVisible ? "Visible" : "Hidden"}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              {sectionKey}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </DraggableCard>
                  );
                })}
              </SortableContainer>
            </div>
          </CardContent>
        </Card>
      </DashboardSection>

      {/* General Site Content */}
      <DashboardSection title="General Content">
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Sitewide Information</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
                <FormItem label="Hero Title">
                    <Input value={content.hero?.title || ''} onChange={e => handleInputChange('hero', 'title', e.target.value)} />
                </FormItem>
                <FormItem label="Your Name">
                    <Input value={content.hero?.name || ''} onChange={e => handleInputChange('hero', 'name', e.target.value)} />
                </FormItem>
                <FormItem label="Hero Description">
                    <Textarea value={content.hero?.description || ''} onChange={e => handleInputChange('hero', 'description', e.target.value)} />
                </FormItem>
                 <FormItem label="Hero Image">
                    <FileUpload 
                        id="hero-image"
                        path="hero.imageUrl"
                        fileData={getFileUrlAndType('hero.imageUrl')}
                        onFileSelect={handleFileSelect}
                        onUrlChange={handleUrlChange}
                        showPreview={false}
                        fileName={getFileUrlAndType('hero.imageUrl').fileName}
                    />
                </FormItem>
                 <FormItem label="Hero Image Hint">
                    <Input placeholder="e.g. 'developer portrait'" value={content.hero?.imageHint || ''} onChange={e => handleInputChange('hero', 'imageHint', e.target.value)} />
                </FormItem>
            </div>
             <div className="space-y-4">
                <FormItem label="Biography">
                    <Textarea value={content.bio?.description || ''} className="min-h-[150px]" onChange={e => handleInputChange('bio', 'description', e.target.value)} />
                </FormItem>
                 <FormItem label="Footer Copyright Text">
                    <Input value={content.footer?.copyright || ''} onChange={e => handleInputChange('footer', 'copyright', e.target.value)} />
                </FormItem>
                <FormItem label="GitHub URL">
                    <Input value={content.footer?.githubUrl || ''} onChange={e => handleInputChange('footer', 'githubUrl', e.target.value)} />
                </FormItem>
                <FormItem label="LinkedIn URL">
                    <Input value={content.footer?.linkedinUrl || ''} onChange={e => handleInputChange('footer', 'linkedinUrl', e.target.value)} />
                </FormItem>
                <FormItem label="Instagram URL">
                    <Input value={content.footer?.instagramUrl || ''} onChange={e => handleInputChange('footer', 'instagramUrl', e.target.value)} />
                </FormItem>
                 <FormItem label="TikTok URL">
                    <Input value={content.footer?.tiktokUrl || ''} onChange={e => handleInputChange('footer', 'tiktokUrl', e.target.value)} />
                </FormItem>
                 <FormItem label="Facebook URL">
                    <Input value={content.footer?.facebookUrl || ''} onChange={e => handleInputChange('footer', 'facebookUrl', e.target.value)} />
                </FormItem>
            </div>
          </CardContent>
        </Card>
      </DashboardSection>

      {/* Projects Section */}
      <DashboardSection title="Projects">
        {/* Projects Summary */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Projects Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                  {content.projects?.filter((p: any) => p.visible !== false).length || 0} Visible
                </Badge>
                <Badge variant="secondary">
                  {content.projects?.filter((p: any) => p.visible === false).length || 0} Hidden
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Total: {content.projects?.length || 0} projects
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Section Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-body text-foreground">Projects Section Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the projects section title and visibility on your portfolio.
            </p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <FormItem label="Section Title">
                    <Input 
                      value={content.sectionTitles?.projects || 'Projects'} 
                      onChange={e => handleInputChange('sectionTitles', 'projects', e.target.value)} 
                      placeholder="Projects"
                    />
                  </FormItem>
                </div>
                <div className="ml-6">
                  <VisibilityCheckbox 
                    label="Show Projects Section" 
                    checked={previewVisibility?.projects !== false} 
                    onChange={(checked) => handleVisibilityChange('projects', checked)} 
                  />
                </div>
              </div>
              
              <FormItem label="Section Subtitle">
                <Textarea 
                  value={content.sectionSubtitles?.projects || 'A selection of my work in game development and extended reality. Each project represents a unique challenge and a passion for creating engaging experiences.'} 
                  onChange={e => handleInputChange('sectionSubtitles', 'projects', e.target.value)} 
                  placeholder="Describe your projects section"
                  className="min-h-[80px]"
                />
              </FormItem>
            </div>
          </CardContent>
        </Card>

        {/* Projects Content */}
        <SortableContainer 
          items={projectIds}
          onReorder={handleReorderProjects}
        >
          {(content.projects || []).map((project: any, index: number) => {
              const pathPrefix = `projects[${index}]`;
              return (
                  <DraggableCard key={projectIds[index] || `project-${index}`} id={projectIds[index] || `project-${index}`}>
                    <DashboardCard 
                      title={project.title} 
                      onRemove={() => handleRemoveItem('projects', index)}
                      isHidden={project.visible === false}
                      onVisibilityChange={(visible) => handleNestedInputChange('projects', index, 'visible', visible)}
                    >
                        <FormItem label="Title">
                            <Input value={project.title || ''} onChange={e => handleNestedInputChange('projects', index, 'title', e.target.value)} />
                        </FormItem>
                        <FormItem label="Subtitle (for cards)">
                            <Input value={project.subtitle || ''} onChange={e => handleNestedInputChange('projects', index, 'subtitle', e.target.value)} />
                        </FormItem>
                        <FormItem label="Description (for detail page)">
                            <Textarea value={project.description || ''} onChange={e => handleNestedInputChange('projects', index, 'description', e.target.value)} />
                        </FormItem>
                        <FormItem label="Category">
                            <Input value={project.category || ''} onChange={e => handleNestedInputChange('projects', index, 'category', e.target.value)} />
                        </FormItem>
                        <FormItem label="Tech Stacks (comma-separated)">
                            <Input 
                                placeholder="e.g. Unity, C#, VR SDK, Oculus SDK" 
                                value={techStacksInputs[`projects-${index}`] || ''} 
                                onChange={e => {
                                    const inputValue = e.target.value;
                                    const key = `projects-${index}`;
                                    
                                    // Update the local input state
                                    setTechStacksInputs(prev => ({
                                        ...prev,
                                        [key]: inputValue
                                    }));
                                    
                                    // Convert to array and update the main content
                                    const techStacks = inputValue.split(',').map(tech => tech.trim()).filter(tech => tech !== '');
                                    handleNestedInputChange('projects', index, 'techStacks', techStacks);
                                }} 
                            />
                        </FormItem>
                        <FormItem label="Main Image/Video">
                            <FileUpload 
                                id={`project-media-${index}`}
                                path={`${pathPrefix}.imageUrl`}
                                fileData={getFileUrlAndType(`${pathPrefix}.imageUrl`)}
                                onFileSelect={handleFileSelect}
                                onUrlChange={handleUrlChange}
                                fileName={getFileUrlAndType(`${pathPrefix}.imageUrl`).fileName}
                            />
                        </FormItem>
                        <FormItem label="Additional Images">
                            <div className="space-y-2">
                                {/* File Upload for Multiple Images */}
                                <div className="relative">
                                    <Input 
                                        placeholder="Upload multiple images..." 
                                        value={pendingFiles.filter(pf => pf.path.startsWith(`projects[${index}].images`)).length > 0 
                                            ? `${pendingFiles.filter(pf => pf.path.startsWith(`projects[${index}].images`)).length} image(s) selected`
                                            : (project.images && project.images.length > 0 ? `${project.images.length} image(s) uploaded` : '')
                                        }
                                        readOnly
                                        className="pr-10"
                                    />
                                    <label htmlFor={`project-images-${index}`} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-primary">
                                        <Upload className="h-5 w-5" />
                                        <span className="sr-only">Upload Images</span>
                                    </label>
                                    <Input 
                                        id={`project-images-${index}`}
                                        type="file" 
                                        className="sr-only"
                                        multiple
                                        accept="image/*"
                                        onChange={(e) => handleFileSelect(e, `projects[${index}].images`)}
                                    />
                                </div>
                                
                                {/* Preview of uploaded images */}
                                {(project.images && Array.isArray(project.images) && project.images.length > 0) && (
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-muted-foreground">
                                                Uploaded images ({project.images.length})
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-xs h-6 px-2 text-destructive hover:text-destructive"
                                                onClick={() => {
                                                    // Clear all uploaded images for this project
                                                    handleNestedInputChange('projects', index, 'images', []);
                                                }}
                                            >
                                                Clear All
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                        {project.images.map((imageUrl: string, imgIndex: number) => (
                                            <div key={imgIndex} className="relative aspect-video bg-secondary/20 rounded overflow-hidden">
                                                <img 
                                                    src={imageUrl} 
                                                    alt={`Project image ${imgIndex + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute top-1 right-1 h-6 w-6 p-0 bg-destructive/80 text-destructive-foreground hover:bg-destructive"
                                                    onClick={() => {
                                                        const newImages = [...project.images];
                                                        newImages.splice(imgIndex, 1);
                                                        handleNestedInputChange('projects', index, 'images', newImages);
                                                    }}
                                                >
                                                    ×
                                                </Button>
                                            </div>
                                        ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </FormItem>
                        <FormItem label="Video URLs">
                            <div className="space-y-2">
                                {videoUrlsInputs[`projects-${index}`]?.map((url: string, videoIndex: number) => (
                                    <div key={videoIndex} className="flex gap-2">
                                        <Input 
                                            placeholder="Video URL" 
                                            value={url} 
                                            onChange={e => handleVideoUrlChange(index, videoIndex, e.target.value)} 
                                        />
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => removeVideoUrl(index, videoIndex)}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addVideoUrl(index)}
                                >
                                    Add Video URL
                                </Button>
                            </div>
                        </FormItem>
                        <FormItem label="GitHub URL">
                            <Input value={project.githubUrl || ''} onChange={e => handleNestedInputChange('projects', index, 'githubUrl', e.target.value)} />
                        </FormItem>
                        <FormItem label="Demo URL">
                            <Input value={project.demoUrl || ''} onChange={e => handleNestedInputChange('projects', index, 'demoUrl', e.target.value)} />
                        </FormItem>
                        <FormItem label="Play Store URL">
                            <Input value={project.playStoreUrl || ''} onChange={e => handleNestedInputChange('projects', index, 'playStoreUrl', e.target.value)} />
                        </FormItem>
                        <FormItem label="Apple Store URL">
                            <Input value={project.appleStoreUrl || ''} onChange={e => handleNestedInputChange('projects', index, 'appleStoreUrl', e.target.value)} />
                        </FormItem>
                    </DashboardCard>
                  </DraggableCard>
              );
          })}
          <AddButton onClick={() => handleAddItem('projects')} />
        </SortableContainer>
      </DashboardSection>

      {/* Projects Page Settings */}
      <DashboardSection title="Projects Page">
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-body text-foreground">Projects Page Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Configure the heading and subtitle displayed at the top of the Projects page.
            </p>
          </CardHeader>
          <CardContent className="pt-0 grid gap-4 md:grid-cols-2">
            <FormItem label="Page Title">
              <Input 
                value={content.projectsPage?.title || ''}
                onChange={e => handleInputChange('projectsPage', 'title', e.target.value)}
                placeholder="All Projects"
              />
            </FormItem>
            <FormItem label="Page Subtitle">
              <Input 
                value={content.projectsPage?.subtitle || ''}
                onChange={e => handleInputChange('projectsPage', 'subtitle', e.target.value)}
                placeholder="Explore my complete portfolio of projects"
              />
            </FormItem>
          </CardContent>
        </Card>
      </DashboardSection>

      {/* Education Section */}
      <DashboardSection title="Education">
        {/* Section Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-body text-foreground">Education Section Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the education section title and visibility on your portfolio.
            </p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <FormItem label="Section Title">
                    <Input 
                      value={content.sectionTitles?.education || 'Education'} 
                      onChange={e => handleInputChange('sectionTitles', 'education', e.target.value)} 
                      placeholder="Education"
                    />
                  </FormItem>
                </div>
                <div className="ml-6">
                  <VisibilityCheckbox 
                    label="Show Education Section" 
                    checked={previewVisibility?.education !== false} 
                    onChange={(checked) => handleVisibilityChange('education', checked)} 
                  />
                </div>
              </div>
              
              <FormItem label="Section Subtitle">
                <Textarea 
                  value={content.sectionSubtitles?.education || 'My academic background has provided me with a strong foundation in computer science and specialized knowledge in virtual and augmented reality.'} 
                  onChange={e => handleInputChange('sectionSubtitles', 'education', e.target.value)} 
                  placeholder="Describe your education section"
                  className="min-h-[80px]"
                />
              </FormItem>
            </div>
          </CardContent>
        </Card>

        {/* Education Content */}
        <SortableContainer 
          items={(content.education || []).map((_: any, index: number) => `education-${index}`)}
          onReorder={handleReorderEducation}
        >
          {(content.education || []).map((edu: any, index: number) => (
            <DraggableCard key={`education-${index}`} id={`education-${index}`}>
              <DashboardCard 
                title={edu.institution} 
                onRemove={() => handleRemoveItem('education', index)}
                isHidden={edu.visible === false}
                onVisibilityChange={(visible) => handleNestedInputChange('education', index, 'visible', visible)}
              >
                 <FormItem label="Institution">
                    <Input value={edu.institution || ''} onChange={e => handleNestedInputChange('education', index, 'institution', e.target.value)} />
                  </FormItem>
                   <FormItem label="Degree">
                    <Input value={edu.degree || ''} onChange={e => handleNestedInputChange('education', index, 'degree', e.target.value)} />
                  </FormItem>
                  <FormItem label="Period">
                     <Input value={edu.period || ''} onChange={e => handleNestedInputChange('education', index, 'period', e.target.value)} />
                  </FormItem>
                   <FormItem label="Description">
                     <Textarea value={edu.description || ''} onChange={e => handleNestedInputChange('education', index, 'description', e.target.value)} />
                  </FormItem>
              </DashboardCard>
            </DraggableCard>
          ))}
          <AddButton onClick={() => handleAddItem('education')} />
        </SortableContainer>
      </DashboardSection>
      
      {/* Awards Section */}
      <DashboardSection title="Awards">
        {/* Section Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-body text-foreground">Awards Section Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the awards section title and visibility on your portfolio.
            </p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <FormItem label="Section Title">
                    <Input 
                      value={content.sectionTitles?.awards || 'Awards'} 
                      onChange={e => handleInputChange('sectionTitles', 'awards', e.target.value)} 
                      placeholder="Awards"
                    />
                  </FormItem>
                </div>
                <div className="ml-6">
                  <VisibilityCheckbox 
                    label="Show Awards Section" 
                    checked={previewVisibility?.awards !== false} 
                    onChange={(checked) => handleVisibilityChange('awards', checked)} 
                  />
                </div>
              </div>
              
              <FormItem label="Section Subtitle">
                <Textarea 
                  value={content.sectionSubtitles?.awards || 'Proud of the recognition received for my dedication to creating standout digital experiences.'} 
                  onChange={e => handleInputChange('sectionSubtitles', 'awards', e.target.value)} 
                  placeholder="Describe your awards section"
                  className="min-h-[80px]"
                />
              </FormItem>
            </div>
          </CardContent>
        </Card>

        {/* Awards Content */}
        <SortableContainer 
          items={(content.awards || []).map((_: any, index: number) => `award-${index}`)}
          onReorder={handleReorderAwards}
        >
          {(content.awards || []).map((award: any, index: number) => (
            <DraggableCard key={`award-${index}`} id={`award-${index}`}>
              <DashboardCard 
                title={award.title} 
                onRemove={() => handleRemoveItem('awards', index)}
                isHidden={award.visible === false}
                onVisibilityChange={(visible) => handleNestedInputChange('awards', index, 'visible', visible)}
              >
                  <FormItem label="Title">
                    <Input value={award.title || ''} onChange={e => handleNestedInputChange('awards', index, 'title', e.target.value)} />
                  </FormItem>
                   <FormItem label="Issuer">
                    <Input value={award.issuer || ''} onChange={e => handleNestedInputChange('awards', index, 'issuer', e.target.value)} />
                  </FormItem>
                   <FormItem label="Period">
                    <Input value={award.period || ''} onChange={e => handleNestedInputChange('awards', index, 'period', e.target.value)} />
                  </FormItem>
                   <FormItem label="Description">
                     <Textarea value={award.description || ''} onChange={e => handleNestedInputChange('awards', index, 'description', e.target.value)} />
                  </FormItem>
              </DashboardCard>
            </DraggableCard>
          ))}
          <AddButton onClick={() => handleAddItem('awards')} />
        </SortableContainer>
      </DashboardSection>
      
      {/* Events Section */}
      <DashboardSection title="Public Speaking">
        {/* Section Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Public Speaking Section Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the public speaking section title and visibility on your portfolio.
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <FormItem label="Section Title">
                    <Input 
                      value={content.sectionTitles?.events || 'Public Speaking'} 
                      onChange={e => handleInputChange('sectionTitles', 'events', e.target.value)} 
                      placeholder="Public Speaking"
                    />
                  </FormItem>
                </div>
                <div className="ml-6">
                  <VisibilityCheckbox 
                    label="Show Public Speaking Section" 
                    checked={previewVisibility?.events !== false} 
                    onChange={(checked) => handleVisibilityChange('events', checked)} 
                  />
                </div>
              </div>
              
              <FormItem label="Section Subtitle">
                <Textarea 
                  value={content.sectionSubtitles?.events || 'Sharing insights and passion for technology with the community at various industry events.'} 
                  onChange={e => handleInputChange('sectionSubtitles', 'events', e.target.value)} 
                  placeholder="Describe your public speaking section"
                  className="min-h-[80px]"
                />
              </FormItem>
            </div>
          </CardContent>
        </Card>

        {/* Events Content */}
        <SortableContainer 
          items={(content.events || []).map((_: any, index: number) => `event-${index}`)}
          onReorder={handleReorderEvents}
        >
          {(content.events || []).map((event: any, index: number) => (
            <DraggableCard key={`event-${index}`} id={`event-${index}`}>
              <DashboardCard 
                title={event.name} 
                onRemove={() => handleRemoveItem('events', index)}
                isHidden={event.visible === false}
                onVisibilityChange={(visible) => handleNestedInputChange('events', index, 'visible', visible)}
              >
                  <FormItem label="Event Name">
                    <Input value={event.name || ''} onChange={e => handleNestedInputChange('events', index, 'name', e.target.value)} />
                  </FormItem>
                   <FormItem label="Topic">
                    <Input value={event.topic || ''} onChange={e => handleNestedInputChange('events', index, 'topic', e.target.value)} />
                  </FormItem>
                   <FormItem label="Hosted by">
                    <Input value={event.hostedBy || ''} onChange={e => handleNestedInputChange('events', index, 'hostedBy', e.target.value)} />
                  </FormItem>
                   <FormItem label="Date">
                     <Input value={event.date || ''} onChange={e => handleNestedInputChange('events', index, 'date', e.target.value)} />
                  </FormItem>
              </DashboardCard>
            </DraggableCard>
          ))}
          <AddButton onClick={() => handleAddItem('events')} />
        </SortableContainer>
      </DashboardSection>
      
      {/* Tech Skills Section */}
      <DashboardSection title="Tech Stack">
        {/* Section Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Tech Stack Section Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the tech stack section title and visibility on your portfolio.
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <FormItem label="Section Title">
                  <Input 
                    value={content.sectionTitles?.techStack || 'Tech Stack'} 
                    onChange={e => handleInputChange('sectionTitles', 'techStack', e.target.value)} 
                    placeholder="Tech Stack"
                  />
                </FormItem>
              </div>
              <div className="ml-6">
                <VisibilityCheckbox 
                  label="Show Tech Stack Section" 
                  checked={previewVisibility?.techStack !== false} 
                  onChange={(checked) => handleVisibilityChange('techStack', checked)} 
                />
              </div>
            </div>
            
            <FormItem label="Section Subtitle">
              <Textarea 
                value={content.sectionSubtitles?.techStack || 'The tools and technologies I use to bring immersive experiences to life.'} 
                onChange={e => handleInputChange('sectionSubtitles', 'techStack', e.target.value)} 
                placeholder="Describe your tech stack section"
                className="min-h-[80px]"
              />
            </FormItem>
          </CardContent>
        </Card>

        {/* Tech Skills Content */}
        <SortableContainer 
          items={(content.techSkills || []).map((_: any, index: number) => `techSkill-${index}`)}
          onReorder={handleReorderTechSkills}
        >
          {(content.techSkills || []).map((skill: any, index: number) => (
            <DraggableCard key={`techSkill-${index}`} id={`techSkill-${index}`}>
              <DashboardCard 
                title={skill.name} 
                onRemove={() => handleRemoveItem('techSkills', index)}
                isHidden={skill.visible === false}
                onVisibilityChange={(visible) => handleTechSkillChange(index, 'visible', visible)}
              >
                  <FormItem label="Skill Name">
                    <Input value={skill.name || ''} onChange={e => handleTechSkillChange(index, 'name', e.target.value)} />
                  </FormItem>
                  <FormItem label="Skill Icon">
                    <FileUpload
                      id={`tech-skill-icon-${index}`}
                      path={`techSkills[${index}].iconUrl`}
                      fileData={getFileUrlAndType(`techSkills[${index}].iconUrl`)}
                      onFileSelect={handleFileSelect}
                      onUrlChange={handleUrlChange}
                    />
                    <p className="text-xs text-muted-foreground mt-2">Optional. Upload a custom icon for this skill.</p>
                  </FormItem>
              </DashboardCard>
            </DraggableCard>
          ))}
          <AddButton onClick={() => handleAddItem('techSkills')} />
        </SortableContainer>
      </DashboardSection>

      {/* Contact Section */}
      <DashboardSection title="Contact">
        {/* Section Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Contact Section Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the contact section title, description, and visibility on your portfolio.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <FormItem label="Section Title">
                  <Input 
                    value={content.sectionTitles?.contact || 'Contact'} 
                    onChange={e => handleInputChange('sectionTitles', 'contact', e.target.value)} 
                    placeholder="Contact"
                  />
                </FormItem>
              </div>
              <div className="ml-6">
                <VisibilityCheckbox 
                  label="Show Contact Section" 
                  checked={previewVisibility?.contact !== false} 
                  onChange={(checked) => handleVisibilityChange('contact', checked)} 
                />
              </div>
            </div>
            
            <FormItem label="Contact Form Description">
              <Textarea 
                value={content.sectionTitles?.contactSubtitle || 'Have a project in mind or just want to say hello? I\'d love to hear from you.'} 
                onChange={e => handleInputChange('sectionTitles', 'contactSubtitle', e.target.value)} 
                placeholder="Have a project in mind or just want to say hello? I'd love to hear from you."
                className="min-h-[80px]"
              />
            </FormItem>

            {/* Required Fields Controls */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Required Fields</h4>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="req-name"
                    checked={(content.contactFormRequired?.name ?? true) !== false}
                    onCheckedChange={(checked) => handleInputChange('contactFormRequired', 'name', !!checked)}
                  />
                  <label htmlFor="req-name" className="text-sm font-medium leading-none">Name Required</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="req-email"
                    checked={(content.contactFormRequired?.email ?? true) !== false}
                    onCheckedChange={(checked) => handleInputChange('contactFormRequired', 'email', !!checked)}
                  />
                  <label htmlFor="req-email" className="text-sm font-medium leading-none">Email Required</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="req-phone"
                    checked={(content.contactFormRequired?.phone ?? false) === true}
                    onCheckedChange={(checked) => handleInputChange('contactFormRequired', 'phone', !!checked)}
                  />
                  <label htmlFor="req-phone" className="text-sm font-medium leading-none">Phone Required</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="req-message"
                    checked={(content.contactFormRequired?.message ?? true) !== false}
                    onCheckedChange={(checked) => handleInputChange('contactFormRequired', 'message', !!checked)}
                  />
                  <label htmlFor="req-message" className="text-sm font-medium leading-none">Message Required</label>
                </div>
              </div>
            </div>

            {/* Contact Form Fields */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Contact Form Fields</h4>
              <div className="grid gap-4 md:grid-cols-2">
                <FormItem label="Name Field Label">
                  <Input 
                    value={content.sectionTitles?.contactNameLabel || 'Name'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactNameLabel', e.target.value)} 
                    placeholder="Name"
                  />
                </FormItem>
                <FormItem label="Email Field Label">
                  <Input 
                    value={content.sectionTitles?.contactEmailLabel || 'Email'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactEmailLabel', e.target.value)} 
                    placeholder="Email"
                  />
                </FormItem>
                <FormItem label="Phone Field Label">
                  <Input 
                    value={content.sectionTitles?.contactPhoneLabel || 'Phone Number'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactPhoneLabel', e.target.value)} 
                    placeholder="Phone Number"
                  />
                </FormItem>
                <FormItem label="Message Field Label">
                  <Input 
                    value={content.sectionTitles?.contactMessageLabel || 'Message'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactMessageLabel', e.target.value)} 
                    placeholder="Message"
                  />
                </FormItem>
                <FormItem label="Name Field Placeholder">
                  <Input 
                    value={content.sectionTitles?.contactNamePlaceholder || 'Your Name'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactNamePlaceholder', e.target.value)} 
                    placeholder="Your Name"
                  />
                </FormItem>
                <FormItem label="Email Field Placeholder">
                  <Input 
                    value={content.sectionTitles?.contactEmailPlaceholder || 'your.email@example.com'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactEmailPlaceholder', e.target.value)} 
                    placeholder="your.email@example.com"
                  />
                </FormItem>
                <FormItem label="Phone Field Placeholder">
                  <Input 
                    value={content.sectionTitles?.contactPhonePlaceholder || 'Your phone number'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactPhonePlaceholder', e.target.value)} 
                    placeholder="Your phone number"
                  />
                </FormItem>
                <FormItem label="Message Field Placeholder">
                  <Input 
                    value={content.sectionTitles?.contactMessagePlaceholder || 'Tell me about your project or idea.'} 
                    onChange={e => handleInputChange('sectionTitles', 'contactMessagePlaceholder', e.target.value)} 
                    placeholder="Tell me about your project or idea."
                  />
                </FormItem>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Email Auto-Reply Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Email Auto-Reply Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the automatic email sent to users after they submit the contact form.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="auto-reply-enabled"
                checked={(content.emailSettings?.autoReplyEnabled ?? true) !== false}
                onCheckedChange={(checked) => handleInputChange('emailSettings', 'autoReplyEnabled', !!checked)}
              />
              <label htmlFor="auto-reply-enabled" className="text-sm font-medium leading-none">Enable auto-reply to sender</label>
            </div>
            <FormItem label="Auto-Reply Subject">
              <Input 
                value={content.emailSettings?.autoReplySubject || 'Thanks for reaching out! We received your message'} 
                onChange={e => handleInputChange('emailSettings', 'autoReplySubject', e.target.value)} 
                placeholder="Thanks for reaching out! We received your message"
              />
            </FormItem>
            <FormItem label="Auto-Reply Intro">
              <Textarea 
                value={content.emailSettings?.autoReplyIntro || 'Hi {name},\n\nThanks for contacting me. I received your message and will get back to you soon.'} 
                onChange={e => handleInputChange('emailSettings', 'autoReplyIntro', e.target.value)} 
                placeholder="Hi {name},\n\nThanks for contacting me. I received your message and will get back to you soon."
                className="min-h-[100px]"
              />
              <p className="text-xs text-muted-foreground mt-1">Use {"{name}"} placeholder to include the sender's name.</p>
            </FormItem>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="include-original-message"
                checked={(content.emailSettings?.includeOriginalMessage ?? true) !== false}
                onCheckedChange={(checked) => handleInputChange('emailSettings', 'includeOriginalMessage', !!checked)}
              />
              <label htmlFor="include-original-message" className="text-sm font-medium leading-none">Include user's original message in auto-reply</label>
            </div>
            <FormItem label="Success Message (shown on site)">
              <Input 
                value={content.emailSettings?.successMessage || 'Thank you! Your message has been sent successfully.'} 
                onChange={e => handleInputChange('emailSettings', 'successMessage', e.target.value)} 
                placeholder="Thank you! Your message has been sent successfully."
              />
            </FormItem>
            <FormItem label="Signature">
              <Textarea 
                value={content.emailSettings?.autoReplySignature || 'Best regards,\nMahmoud'} 
                onChange={e => handleInputChange('emailSettings', 'autoReplySignature', e.target.value)} 
                placeholder="Best regards,\nMahmoud"
                className="min-h-[80px]"
              />
            </FormItem>
          </CardContent>
        </Card>

        {/* Contact Form Upload Settings */}
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Contact Form Upload</CardTitle>
            <p className="text-sm text-muted-foreground">Optionally allow users to attach a CV/attachment to the message.</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="upload-enabled"
                checked={(content.contactFormUpload?.enabled ?? false) === true}
                onCheckedChange={(checked) => handleInputChange('contactFormUpload', 'enabled', !!checked)}
              />
              <label htmlFor="upload-enabled" className="text-sm font-medium leading-none">Enable file upload</label>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <FormItem label="Accepted File Types (comma-separated)">
                <Input 
                  value={content.contactFormUpload?.accept || '.pdf,.doc,.docx'} 
                  onChange={e => handleInputChange('contactFormUpload', 'accept', e.target.value)} 
                  placeholder=".pdf,.doc,.docx"
                />
              </FormItem>
              <FormItem label="Max File Size (MB)">
                <Input 
                  type="number"
                  value={content.contactFormUpload?.maxSizeMB ?? 5} 
                  onChange={e => handleInputChange('contactFormUpload', 'maxSizeMB', e.target.value)} 
                  placeholder="5"
                />
              </FormItem>
            </div>
          </CardContent>
        </Card>
      </DashboardSection>

      {/* Theme & Branding */}
      <DashboardSection title="Theme & Branding">
        <Card className="bg-secondary/30 md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-body text-foreground">Theme Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormItem label="Default Theme">
              <select 
                className="w-full h-10 rounded-md border bg-background px-3"
                value={content.siteSettings?.defaultTheme || 'system'}
                onChange={(e) => handleInputChange('siteSettings', 'defaultTheme', e.target.value)}
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </FormItem>
            <div className="grid gap-4 md:grid-cols-2">
              <FormItem label="Light Primary (HSL)">
                <Input value={content.themeColors?.lightPrimaryHsl || ''} onChange={e => handleInputChange('themeColors', 'lightPrimaryHsl', e.target.value)} placeholder="263.4 70% 50.4%" />
              </FormItem>
              <FormItem label="Light Accent (HSL)">
                <Input value={content.themeColors?.lightAccentHsl || ''} onChange={e => handleInputChange('themeColors', 'lightAccentHsl', e.target.value)} placeholder="240 5.9% 10%" />
              </FormItem>
              <FormItem label="Dark Primary (HSL)">
                <Input value={content.themeColors?.darkPrimaryHsl || ''} onChange={e => handleInputChange('themeColors', 'darkPrimaryHsl', e.target.value)} placeholder="263.4 70% 50.4%" />
              </FormItem>
              <FormItem label="Dark Accent (HSL)">
                <Input value={content.themeColors?.darkAccentHsl || ''} onChange={e => handleInputChange('themeColors', 'darkAccentHsl', e.target.value)} placeholder="192.4 95.3% 82.5%" />
              </FormItem>
            </div>
            <p className="text-xs text-muted-foreground">Enter HSL values as shown (e.g., 263.4 70% 50.4%).</p>
          </CardContent>
        </Card>
      </DashboardSection>


    </div>
  );
}


// Helper Components for Dashboard Layout
function DashboardSection({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <section className="mb-12">
            <h2 className="text-2xl font-bold tracking-tight mb-6 font-headline text-accent uppercase">{title}</h2>
            {children}
        </section>
    );
}

function DashboardCard({ title, children, onRemove, isHidden, onVisibilityChange }: { 
    title: string, 
    children: React.ReactNode, 
    onRemove?: () => void, 
    isHidden?: boolean,
    onVisibilityChange?: (visible: boolean) => void 
}) {
    return (
        <Card className={`bg-secondary/30 overflow-hidden ${isHidden ? 'opacity-60 border-dashed' : ''}`}>
            <CardHeader className="flex flex-row items-center justify-between p-4 gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
                    <CardTitle className="text-lg font-body text-foreground truncate max-w-full">{title || "New Item"}</CardTitle>
                    {isHidden && (
                        <Badge variant="secondary" className="text-xs flex-shrink-0">
                            Hidden
                        </Badge>
                    )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    {onVisibilityChange && (
                        <div className="flex items-center space-x-1">
                            <Checkbox 
                                checked={!isHidden}
                                onCheckedChange={onVisibilityChange}
                                className="h-4 w-4 flex-shrink-0"
                            />
                            <span className="text-xs text-muted-foreground whitespace-nowrap">Show</span>
                        </div>
                    )}
                    {onRemove && (
                        <Button variant="ghost" size="icon" onClick={onRemove} className="flex-shrink-0 h-8 w-8">
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive"/>
                            <span className="sr-only">Remove Item</span>
                        </Button>
                    )}
                </div>
            </CardHeader>
            <CardContent className="space-y-4 p-4 pt-0">
                {children}
            </CardContent>
        </Card>
    );
}

function AddButton({ onClick }: { onClick: () => void }) {
    const [isAdding, setIsAdding] = useState(false);
    
    const handleClick = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (isAdding) return; // Prevent multiple clicks
        
        setIsAdding(true);
        onClick();
        
        // Small delay to prevent rapid clicking
        setTimeout(() => {
            setIsAdding(false);
        }, 500);
    };
    
    return (
        <Button 
            variant="outline" 
            className="w-full h-full min-h-[150px] border-dashed border-2" 
            onClick={handleClick}
            disabled={isAdding}
        >
            <PlusCircle className="mr-2"/>
            {isAdding ? 'Adding...' : 'Add New'}
        </Button>
    )
}

function VisibilityCheckbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox 
        id={`visibility-${label.toLowerCase().replace(/\s+/g, '-')}`}
        checked={checked}
        onCheckedChange={onChange}
      />
      <label 
        htmlFor={`visibility-${label.toLowerCase().replace(/\s+/g, '-')}`}
        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
      >
        {label}
      </label>
    </div>
  );
}

function FormItem({ label, children }: { label: string, children: React.ReactNode }) {
    return (
        <div className="space-y-1.5">
            <label className="text-sm font-medium text-muted-foreground">{label}</label>
            {children}
        </div>
    )
}

interface FileUploadProps {
    id: string;
    path: string;
    fileData: { url: string; type: 'image' | 'video' | 'resume' | 'unknown' };
    onFileSelect: (e: ChangeEvent<HTMLInputElement>, path: string) => void;
    onUrlChange: (path: string, value: string) => void;
    showPreview?: boolean;
    fileName?: string; // Add file name prop
}

function FileUpload({ id, path, fileData, onFileSelect, onUrlChange, showPreview = true, fileName }: FileUploadProps) {
  const { url, type } = fileData;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Input 
            placeholder="Paste URL or upload file..." 
            value={url?.startsWith('blob:') ? (fileName || 'Local file selected') : (url || '')}
            onChange={(e) => onUrlChange(path, e.target.value)}
            className="pr-10"
        />
        <label htmlFor={id} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-primary">
            <Upload className="h-5 w-5" />
            <span className="sr-only">Upload</span>
        </label>
        <Input 
            id={id}
            type="file" 
            className="sr-only"
            onChange={(e) => onFileSelect(e, path)}
            accept="image/*,video/*"
        />
      </div>
       {url && showPreview && (
        <div className="mt-2">
          {type === 'video' ? (
            <video src={url} controls className="w-full h-auto rounded-md" />
          ) : (
            type === 'image' && <img src={url} alt="Preview" className="w-full h-auto rounded-md" />
          )}
        </div>
      )}
    </div>
  )
}
    

    
