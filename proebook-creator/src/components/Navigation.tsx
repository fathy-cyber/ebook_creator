import React from 'react';
import { Button } from './ui';
import { BookOpen, User } from 'lucide-react';
import { toast } from 'sonner';

interface NavigationProps {
  onNewProject?: () => void;
  hasActiveProject?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({ onNewProject, hasActiveProject = false }) => {
  const handleMyProjects = () => {
    if (hasActiveProject) {
      toast.info('You are currently working on a project', {
        description: 'Your current project is displayed below',
        duration: 3000
      });
    } else {
      toast.info('My Projects feature', {
        description: 'Create your first project to see it here',
        duration: 3000
      });
    }
  };

  const handleTemplates = () => {
    if (hasActiveProject) {
      toast.info('Design templates available', {
        description: 'Go to the Design Preview tab to browse 12 professional templates',
        duration: 4000
      });
    } else {
      toast.info('Template library', {
        description: 'Generate an ebook first to access 12 professional design templates',
        duration: 4000
      });
    }
  };

  const handleHelp = () => {
    toast.info('ProEbook Creator Help', {
      description: '1. Enter your book details and click Generate\n2. Review and edit content in the tabs\n3. Customize design in Design Preview\n4. Export your ebook in PDF/DOCX/EPUB format',
      duration: 6000
    });
  };

  const handleAccount = () => {
    toast.info('Account features', {
      description: 'User authentication and project management coming soon',
      duration: 3000
    });
  };

  const handleNewProject = () => {
    if (onNewProject) {
      onNewProject();
    } else {
      window.location.reload();
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-background-surface/95 backdrop-blur-xl border-b border-neutral-200 transition-shadow">
      <div className="container mx-auto px-xl">
        <div className="flex items-center justify-between h-[72px]">
          {/* Logo and Brand */}
          <div className="flex items-center gap-sm cursor-pointer" onClick={() => window.location.reload()}>
            <BookOpen className="w-9 h-9 text-primary-500" />
            <span className="text-large font-semibold text-neutral-900">
              ProEbook Creator
            </span>
          </div>

          {/* Center Navigation */}
          <div className="hidden md:flex items-center gap-md">
            <button
              onClick={handleMyProjects}
              className="text-body text-neutral-700 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              My Projects
            </button>
            <button
              onClick={handleTemplates}
              className="text-body text-neutral-700 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              Templates
            </button>
            <button
              onClick={handleHelp}
              className="text-body text-neutral-700 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              Help
            </button>
          </div>

          {/* User Account & CTA */}
          <div className="flex items-center gap-md">
            <button 
              onClick={handleAccount}
              className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center hover:bg-primary-100 transition-colors"
            >
              <User className="w-5 h-5 text-primary-500" />
            </button>
            <Button 
              variant="primary" 
              className="h-12 hidden md:flex"
              onClick={handleNewProject}
            >
              New Project
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};
