import React, { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { EbookData, DesignSettings, AdvancedDesignState, TextElement, EditHistoryItem, AnyElement, Chapter } from '@/lib/types';
import { DesignToolbar } from './design-editor/DesignToolbar';
import { AIDesignTools } from './design-editor/AIDesignTools';
import { DesignCanvas } from './design-editor/DesignCanvas';
import { PageNavigator } from './design-editor/PageNavigator';
import { TemplateLibrary } from './design-editor/TemplateLibrary';
import { BackendStatusIndicator } from '../BackendStatusIndicator';
import { Button, ConfirmModal, InputModal, SelectModal, PageSelectorModal } from '../ui';
import { Save, Undo, Redo, Eye, FileDown, RotateCcw, Grid, Sparkles, ChevronLeft, ChevronRight, Settings, TrendingUp, Calculator, GitCompare, Wand2 } from 'lucide-react';
import { templateService } from '@/lib/templateService';
import { templateLibrary, applyTemplateToState, TemplateDefinition } from '@/lib/templateLibrary';
import { AIProviderSettings, UsageDashboard, CostCalculator, ModelComparison, ContentHumanization } from '../ai-provider';

interface AdvancedDesignEditorProps {
  ebook: EbookData;
  designSettings: DesignSettings;
  onUpdateDesign: (updates: Partial<DesignSettings>) => void;
  onUpdateEbook?: (updates: Partial<EbookData>) => void;
}

// Store design state per page
interface PageDesignState {
  [pageIndex: number]: AdvancedDesignState;
}

// Modal types
type ModalType = 'save-template' | 'load-template' | 'apply-all' | 'apply-chapter' | 'apply-selected' | 'apply-template-all' | 'apply-template-selected' | 'reset-page' | null;

// State for template application
interface TemplateApplicationState {
  template: TemplateDefinition | null;
  mode: 'current' | 'all' | 'selected';
}

export const AdvancedDesignEditor: React.FC<AdvancedDesignEditorProps> = ({
  ebook,
  designSettings,
  onUpdateDesign,
  onUpdateEbook,
}) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pageDesignStates, setPageDesignStates] = useState<PageDesignState>({});
  const [editHistory, setEditHistory] = useState<EditHistoryItem[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [editMode, setEditMode] = useState<'edit' | 'preview'>('edit');
  const [lastSave, setLastSave] = useState<Date>(new Date());
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [availableTemplates, setAvailableTemplates] = useState<Array<{ value: string; label: string; description?: string }>>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [pendingTemplateApp, setPendingTemplateApp] = useState<TemplateApplicationState>({ template: null, mode: 'current' });
  const autoSaveTimerRef = useRef<NodeJS.Timeout>();
  const [activeAITab, setActiveAITab] = useState<'settings' | 'usage' | 'calculator' | 'comparison' | 'humanization'>('settings');

  // Get current page design state
  const currentDesignState = pageDesignStates[currentPageIndex] || getDefaultDesignState();

  function getDefaultDesignState(): AdvancedDesignState {
    return {
      elements: [],
      selectedElementId: null,
      backgroundColor: '#ffffff',
      template: 'modern',
      colorPalette: {
        primary: '#2563eb',
        secondary: '#64748b',
        accent: '#f59e0b',
        background: '#ffffff',
        text: '#1e293b',
      },
      fontPairing: {
        title: 'Playfair Display',
        body: 'Open Sans',
        displayName: 'Classic Elegance',
      },
      gridEnabled: true,
      snapToGrid: true,
      aiStyleApplied: false,
    };
  }

  // Initialize design state for current page if it doesn't exist
  useEffect(() => {
    if (!pageDesignStates[currentPageIndex] && ebook.chapters[currentPageIndex]) {
      const chapter = ebook.chapters[currentPageIndex];
      const initialElement: TextElement = {
        id: `element-${currentPageIndex}-1`,
        type: 'text',
        content: chapter.content,
        position: { x: 24, y: 80 }, // Proper margins from left and top
        size: { width: 402, height: 500 }, // Adjusted to fit within new page dimensions with margins
        zIndex: 1,
        fontFamily: designSettings.fontFamily,
        fontSize: designSettings.fontSize,
        color: '#1e293b',
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        alignment: 'left',
        lineHeight: designSettings.lineSpacing,
        headingLevel: 'body',
        indentLeft: 0,
        indentRight: 0,
      };

      const newState = {
        ...getDefaultDesignState(),
        elements: [initialElement],
      };

      setPageDesignStates(prev => ({
        ...prev,
        [currentPageIndex]: newState,
      }));

      saveToHistory(newState, `Initialize page ${currentPageIndex + 1}`);
    }
  }, [currentPageIndex, ebook.chapters, designSettings]);

  // Auto-save functionality
  useEffect(() => {
    autoSaveTimerRef.current = setInterval(() => {
      handleSave();
    }, 30000); // Save every 30 seconds

    return () => {
      if (autoSaveTimerRef.current) {
        clearInterval(autoSaveTimerRef.current);
      }
    };
  }, [pageDesignStates]);

  const saveToHistory = useCallback((state: AdvancedDesignState, description: string) => {
    setEditHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      const newItem: EditHistoryItem = {
        timestamp: Date.now(),
        state: JSON.parse(JSON.stringify(state)),
        description,
      };
      const updated = [...newHistory, newItem];
      
      // Keep only last 50 items
      if (updated.length > 50) {
        return updated.slice(-50);
      }
      return updated;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [historyIndex]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setPageDesignStates(prev => ({
        ...prev,
        [currentPageIndex]: editHistory[newIndex].state,
      }));
      toast.info('Undone', { duration: 1000 });
    }
  }, [historyIndex, editHistory, currentPageIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < editHistory.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setPageDesignStates(prev => ({
        ...prev,
        [currentPageIndex]: editHistory[newIndex].state,
      }));
      toast.info('Redone', { duration: 1000 });
    }
  }, [historyIndex, editHistory, currentPageIndex]);

  const handleSave = useCallback(() => {
    // Save current state to localStorage
    localStorage.setItem('proebook-design-states', JSON.stringify(pageDesignStates));
    localStorage.setItem('proebook-design-settings', JSON.stringify(designSettings));
    
    // Update parent with canvas state for export integration
    onUpdateDesign({ 
      canvasState: currentDesignState,
      allPagesDesign: pageDesignStates 
    } as any);
    
    setLastSave(new Date());
    toast.success('Design saved', { duration: 2000 });
  }, [pageDesignStates, designSettings, currentDesignState, onUpdateDesign]);

  const updateCurrentPageState = useCallback((updates: Partial<AdvancedDesignState>) => {
    setPageDesignStates(prev => {
      const newState = {
        ...currentDesignState,
        ...updates,
      };
      saveToHistory(newState, 'Update page design');
      return {
        ...prev,
        [currentPageIndex]: newState,
      };
    });
  }, [currentPageIndex, currentDesignState, saveToHistory]);

  const handleUpdateElement = useCallback((elementId: string, updates: Partial<AnyElement>) => {
    const newElements = currentDesignState.elements.map(el => 
      el.id === elementId ? { ...el, ...updates } as AnyElement : el
    );
    updateCurrentPageState({ elements: newElements });
  }, [currentDesignState, updateCurrentPageState]);

  const handleAddElement = useCallback((element: AnyElement) => {
    const newElements = [...currentDesignState.elements, element];
    updateCurrentPageState({ elements: newElements });
    toast.success('Element added', { duration: 1500 });
  }, [currentDesignState, updateCurrentPageState]);

  const handleDeleteElement = useCallback((elementId: string) => {
    const newElements = currentDesignState.elements.filter(el => el.id !== elementId);
    const newSelectedId = currentDesignState.selectedElementId === elementId ? null : currentDesignState.selectedElementId;
    updateCurrentPageState({ 
      elements: newElements,
      selectedElementId: newSelectedId,
    });
    toast.success('Element deleted', { duration: 1500 });
  }, [currentDesignState, updateCurrentPageState]);

  const handleSelectElement = useCallback((elementId: string | null) => {
    updateCurrentPageState({ selectedElementId: elementId });
  }, [updateCurrentPageState]);

  const handleApplyFontToPage = useCallback((fontFamily: string) => {
    const updatedElements = currentDesignState.elements.map(el => {
      if (el.type === 'text') {
        return { ...el, fontFamily } as AnyElement;
      }
      return el;
    });
    
    updateCurrentPageState({ 
      elements: updatedElements,
      fontPairing: {
        ...currentDesignState.fontPairing,
        body: fontFamily,
      }
    });
    
    toast.success(`Applied "${fontFamily}" to all text on this page`, { duration: 2000 });
  }, [currentDesignState, updateCurrentPageState]);

  const handleResetPage = useCallback(() => {
    setActiveModal('reset-page');
  }, []);

  const confirmResetPage = useCallback(() => {
    const savedStates = localStorage.getItem('proebook-design-states');
    if (savedStates) {
      const parsed = JSON.parse(savedStates);
      if (parsed[currentPageIndex]) {
        setPageDesignStates(prev => ({
          ...prev,
          [currentPageIndex]: parsed[currentPageIndex],
        }));
        toast.success('Page reset to last save', { duration: 2000 });
      } else {
        toast.error('No saved state found for this page', { duration: 2000 });
      }
    } else {
      toast.error('No saved state found', { duration: 2000 });
    }
  }, [currentPageIndex]);

  const handlePreview = useCallback(() => {
    setEditMode(prev => {
      const newMode = prev === 'edit' ? 'preview' : 'edit';
      toast.info(newMode === 'edit' ? 'Edit mode activated' : 'Preview mode activated', { duration: 1500 });
      return newMode;
    });
  }, []);

  const handleExport = useCallback(() => {
    toast.info('Switch to Export tab to download your eBook', { duration: 3000 });
  }, []);

  // Page navigation handlers
  const handlePreviousPage = useCallback(() => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
      toast.info(`Page ${currentPageIndex}`, { duration: 1000 });
    }
  }, [currentPageIndex]);

  const handleNextPage = useCallback(() => {
    if (currentPageIndex < ebook.chapters.length - 1) {
      setCurrentPageIndex(prev => prev + 1);
      toast.info(`Page ${currentPageIndex + 2}`, { duration: 1000 });
    }
  }, [currentPageIndex, ebook.chapters.length]);

  const handlePageSelect = useCallback((pageIndex: number) => {
    if (pageIndex >= 0 && pageIndex < ebook.chapters.length) {
      setCurrentPageIndex(pageIndex);
      toast.info(`Jumped to page ${pageIndex + 1}`, { duration: 1500 });
    }
  }, [ebook.chapters.length]);

  // Add empty page before current page
  const handleAddEmptyPage = useCallback(() => {
    const newChapter: Chapter = {
      id: `chapter-${Date.now()}`,
      number: currentPageIndex + 1,
      title: `New Page ${currentPageIndex + 1}`,
      content: 'This is a new empty page. Double-click to edit the content.',
      wordCount: 0,
    };

    // Insert new chapter at current position
    const updatedChapters = [
      ...ebook.chapters.slice(0, currentPageIndex),
      newChapter,
      ...ebook.chapters.slice(currentPageIndex).map((ch, idx) => ({
        ...ch,
        number: ch.number + 1,
      })),
    ];

    // Update ebook chapters array with new chapter
    if (onUpdateEbook) {
      onUpdateEbook({ 
        chapters: updatedChapters,
        chapterCount: updatedChapters.length,
        wordCount: updatedChapters.reduce((sum, ch) => sum + ch.wordCount, 0)
      });
    }
    
    // Shift all page design states down by 1
    const newPageDesignStates: PageDesignState = {};
    Object.keys(pageDesignStates).forEach(key => {
      const pageIndex = parseInt(key);
      if (pageIndex >= currentPageIndex) {
        newPageDesignStates[pageIndex + 1] = pageDesignStates[pageIndex];
      } else {
        newPageDesignStates[pageIndex] = pageDesignStates[pageIndex];
      }
    });

    // Create default design state for new page
    newPageDesignStates[currentPageIndex] = getDefaultDesignState();

    setPageDesignStates(newPageDesignStates);
    
    // Navigate to the new page
    setCurrentPageIndex(currentPageIndex);
    
    toast.success(`Empty page added at position ${currentPageIndex + 1}`, { duration: 2000 });
    
    // Note: In real implementation, we'd need to update the ebook state in parent component
    // For now, this manages the design states correctly
  }, [currentPageIndex, ebook.chapters, pageDesignStates]);

  // Batch design application
  const handleApplyToAllPages = useCallback(() => {
    setActiveModal('apply-all');
  }, []);

  const confirmApplyToAllPages = useCallback(() => {
    const loadingToast = toast.loading('Applying design to all pages...');
    
    setTimeout(() => {
      const newStates: PageDesignState = {};
      for (let i = 0; i < ebook.chapters.length; i++) {
        if (i === currentPageIndex) {
          newStates[i] = currentDesignState;
        } else {
          // Clone current design but update content for each chapter
          const chapter = ebook.chapters[i];
          const clonedState = JSON.parse(JSON.stringify(currentDesignState));
          
          // Update text elements with chapter content
          clonedState.elements = clonedState.elements.map((el: AnyElement) => {
            if (el.type === 'text' && el.id.includes('element-')) {
              return {
                ...el,
                id: `element-${i}-${el.id.split('-').pop()}`,
                content: chapter.content,
              };
            }
            return {
              ...el,
              id: `${el.id}-page-${i}`,
            };
          });
          
          newStates[i] = clonedState;
        }
      }
      setPageDesignStates(newStates);
      handleSave();
      toast.dismiss(loadingToast);
      toast.success(`Design applied to all ${ebook.chapters.length} pages!`, { duration: 3000 });
    }, 500);
  }, [currentDesignState, currentPageIndex, ebook.chapters, handleSave]);

  const handleApplyToChapter = useCallback(() => {
    setActiveModal('apply-chapter');
  }, []);

  const confirmApplyToChapter = useCallback(() => {
    // In this implementation, each chapter is one page
    // So applying to chapter = applying to current page
    handleSave();
    toast.success(`Design applied to current chapter (Page ${currentPageIndex + 1})`, { duration: 2000 });
  }, [handleSave, currentPageIndex]);

  const handleApplyToSelected = useCallback(() => {
    setActiveModal('apply-selected');
  }, []);

  const confirmApplyToSelected = useCallback((selectedPages: number[]) => {
    const loadingToast = toast.loading(`Applying design to ${selectedPages.length} pages...`);
    
    setTimeout(() => {
      const newStates = { ...pageDesignStates };
      
      selectedPages.forEach(pageIndex => {
        if (pageIndex === currentPageIndex) {
          newStates[pageIndex] = currentDesignState;
        } else {
          // Clone current design but update content for each chapter
          const chapter = ebook.chapters[pageIndex];
          const clonedState = JSON.parse(JSON.stringify(currentDesignState));
          
          // Update text elements with chapter content
          clonedState.elements = clonedState.elements.map((el: AnyElement) => {
            if (el.type === 'text' && el.id.includes('element-')) {
              return {
                ...el,
                id: `element-${pageIndex}-${el.id.split('-').pop()}`,
                content: chapter.content,
              };
            }
            return {
              ...el,
              id: `${el.id}-page-${pageIndex}`,
            };
          });
          
          newStates[pageIndex] = clonedState;
        }
      });
      
      setPageDesignStates(newStates);
      handleSave();
      toast.dismiss(loadingToast);
      toast.success(`Design applied to ${selectedPages.length} selected pages!`, { duration: 3000 });
    }, 500);
  }, [currentDesignState, currentPageIndex, ebook.chapters, pageDesignStates, handleSave]);

  // Template management
  const handleSaveTemplate = useCallback(() => {
    setActiveModal('save-template');
  }, []);

  const confirmSaveTemplate = useCallback(async (templateName: string) => {
    const loadingToast = toast.loading('Saving template...');
    
    try {
      const result = await templateService.saveTemplate(
        templateName,
        currentDesignState,
        designSettings
      );

      toast.dismiss(loadingToast);

      if (result.success) {
        toast.success(`Template "${templateName}" saved successfully!`, { duration: 3000 });
      } else {
        // Fallback to localStorage
        templateService.localStorage.saveTemplate(templateName, currentDesignState, designSettings);
        toast.success(`Template "${templateName}" saved locally`, { 
          duration: 3000,
          description: 'Supabase unavailable, using local storage'
        });
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      // Fallback to localStorage
      templateService.localStorage.saveTemplate(templateName, currentDesignState, designSettings);
      toast.success(`Template "${templateName}" saved locally`, { duration: 3000 });
    }
  }, [currentDesignState, designSettings]);

  const handleLoadTemplate = useCallback(async () => {
    setIsLoadingTemplates(true);
    const loadingToast = toast.loading('Loading templates...');

    try {
      const result = await templateService.listTemplates();
      toast.dismiss(loadingToast);

      if (result.success && result.templates && result.templates.length > 0) {
        const options = result.templates.map(t => ({
          value: t.template_name,
          label: t.template_name,
          description: `Updated: ${new Date(t.updated_at).toLocaleDateString()}`,
        }));
        setAvailableTemplates(options);
        setActiveModal('load-template');
      } else {
        // Fallback to localStorage
        const localTemplates = templateService.localStorage.listTemplates();
        if (localTemplates.length > 0) {
          const options = localTemplates.map(t => ({
            value: t.name,
            label: t.name,
            description: `Created: ${new Date(t.createdAt).toLocaleDateString()}`,
          }));
          setAvailableTemplates(options);
          setActiveModal('load-template');
        } else {
          toast.info('No templates found. Create one first!', { duration: 3000 });
        }
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      // Fallback to localStorage
      const localTemplates = templateService.localStorage.listTemplates();
      if (localTemplates.length > 0) {
        const options = localTemplates.map(t => ({
          value: t.name,
          label: t.name,
          description: `Created: ${new Date(t.createdAt).toLocaleDateString()}`,
        }));
        setAvailableTemplates(options);
        setActiveModal('load-template');
      } else {
        toast.info('No templates found. Create one first!', { duration: 3000 });
      }
    } finally {
      setIsLoadingTemplates(false);
    }
  }, []);

  const confirmLoadTemplate = useCallback(async (templateName: string) => {
    const loadingToast = toast.loading('Loading template...');

    try {
      const result = await templateService.loadTemplate(templateName);
      toast.dismiss(loadingToast);

      if (result.success && result.template) {
        updateCurrentPageState(result.template.design_state);
        toast.success(`Template "${templateName}" loaded successfully!`, { duration: 3000 });
      } else {
        // Fallback to localStorage
        const localTemplate = templateService.localStorage.loadTemplate(templateName);
        if (localTemplate) {
          updateCurrentPageState(localTemplate.designState);
          toast.success(`Template "${templateName}" loaded from local storage`, { duration: 3000 });
        } else {
          toast.error(`Template "${templateName}" not found`, { duration: 3000 });
        }
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      // Fallback to localStorage
      const localTemplate = templateService.localStorage.loadTemplate(templateName);
      if (localTemplate) {
        updateCurrentPageState(localTemplate.designState);
        toast.success(`Template "${templateName}" loaded from local storage`, { duration: 3000 });
      } else {
        toast.error(`Template "${templateName}" not found`, { duration: 3000 });
      }
    }
  }, [updateCurrentPageState]);

  // Template Library handlers
  const handleApplyTemplateToCurrentPage = useCallback((template: TemplateDefinition) => {
    const chapter = ebook.chapters[currentPageIndex];
    const newState = applyTemplateToState(template, chapter.content, currentPageIndex);
    updateCurrentPageState(newState);
    toast.success(`Template "${template.name}" applied to current page`, { duration: 2000 });
  }, [currentPageIndex, ebook.chapters, updateCurrentPageState]);

  const handleApplyTemplateToAllPages = useCallback((template: TemplateDefinition) => {
    setPendingTemplateApp({ template, mode: 'all' });
    setActiveModal('apply-template-all');
  }, []);

  const confirmApplyTemplateToAllPages = useCallback(() => {
    if (!pendingTemplateApp.template) return;
    
    const template = pendingTemplateApp.template;
    const loadingToast = toast.loading(`Applying "${template.name}" to all pages...`);
    
    setTimeout(() => {
      const newStates: PageDesignState = {};
      for (let i = 0; i < ebook.chapters.length; i++) {
        const chapter = ebook.chapters[i];
        newStates[i] = applyTemplateToState(template, chapter.content, i);
      }
      
      setPageDesignStates(newStates);
      handleSave();
      toast.dismiss(loadingToast);
      toast.success(`"${template.name}" applied to all ${ebook.chapters.length} pages!`, { duration: 3000 });
      setPendingTemplateApp({ template: null, mode: 'current' });
    }, 500);
  }, [pendingTemplateApp, ebook.chapters, handleSave]);

  const handleApplyTemplateToSelectedPages = useCallback((template: TemplateDefinition) => {
    setPendingTemplateApp({ template, mode: 'selected' });
    setActiveModal('apply-template-selected');
  }, []);

  const confirmApplyTemplateToSelectedPages = useCallback((selectedPages: number[]) => {
    if (!pendingTemplateApp.template) return;
    
    const template = pendingTemplateApp.template;
    const loadingToast = toast.loading(`Applying "${template.name}" to ${selectedPages.length} pages...`);
    
    setTimeout(() => {
      const newStates = { ...pageDesignStates };
      
      selectedPages.forEach(pageIndex => {
        const chapter = ebook.chapters[pageIndex];
        newStates[pageIndex] = applyTemplateToState(template, chapter.content, pageIndex);
      });
      
      setPageDesignStates(newStates);
      handleSave();
      toast.dismiss(loadingToast);
      toast.success(`"${template.name}" applied to ${selectedPages.length} pages!`, { duration: 3000 });
      setPendingTemplateApp({ template: null, mode: 'current' });
    }, 500);
  }, [pendingTemplateApp, ebook.chapters, pageDesignStates, handleSave]);

  return (
    <div className="min-h-full animate-slide-up bg-neutral-50">
      {/* Modals */}
      <ConfirmModal
        isOpen={activeModal === 'apply-all'}
        onClose={() => setActiveModal(null)}
        onConfirm={confirmApplyToAllPages}
        title="Apply to All Pages"
        message={`Apply current design to all ${ebook.chapters.length} pages? This will overwrite existing designs.`}
        confirmText="Apply to All"
        variant="primary"
      />

      <ConfirmModal
        isOpen={activeModal === 'apply-chapter'}
        onClose={() => setActiveModal(null)}
        onConfirm={confirmApplyToChapter}
        title="Apply to Current Chapter"
        message={`Apply and save design for current chapter: "${ebook.chapters[currentPageIndex]?.title || `Chapter ${currentPageIndex + 1}`}"?`}
        confirmText="Apply to Chapter"
        variant="primary"
      />

      <PageSelectorModal
        isOpen={activeModal === 'apply-selected'}
        onClose={() => setActiveModal(null)}
        onConfirm={confirmApplyToSelected}
        chapters={ebook.chapters}
        totalPages={ebook.chapters.length}
        currentPage={currentPageIndex}
      />

      <ConfirmModal
        isOpen={activeModal === 'reset-page'}
        onClose={() => setActiveModal(null)}
        onConfirm={confirmResetPage}
        title="Reset Page"
        message="Are you sure you want to reset this page to the last save? This cannot be undone."
        confirmText="Reset"
        variant="danger"
      />

      <InputModal
        isOpen={activeModal === 'save-template'}
        onClose={() => setActiveModal(null)}
        onSubmit={confirmSaveTemplate}
        title="Save Design Template"
        message="Enter a name for this design template:"
        placeholder="e.g., Modern Blue Theme"
        submitText="Save Template"
      />

      <SelectModal
        isOpen={activeModal === 'load-template'}
        onClose={() => setActiveModal(null)}
        onSelect={confirmLoadTemplate}
        title="Load Design Template"
        message="Select a template to load:"
        options={availableTemplates}
      />

      <ConfirmModal
        isOpen={activeModal === 'apply-template-all'}
        onClose={() => {
          setActiveModal(null);
          setPendingTemplateApp({ template: null, mode: 'current' });
        }}
        onConfirm={confirmApplyTemplateToAllPages}
        title="Apply Template to All Pages"
        message={`Apply "${pendingTemplateApp.template?.name || 'this template'}" to all ${ebook.chapters.length} pages? This will overwrite all existing designs.`}
        confirmText="Apply to All Pages"
        variant="primary"
      />

      <PageSelectorModal
        isOpen={activeModal === 'apply-template-selected'}
        onClose={() => {
          setActiveModal(null);
          setPendingTemplateApp({ template: null, mode: 'current' });
        }}
        onConfirm={confirmApplyTemplateToSelectedPages}
        chapters={ebook.chapters}
        totalPages={ebook.chapters.length}
        currentPage={currentPageIndex}
      />

      {/* ONE-PAGE LAYOUT - Natural Scrolling */}
      <div className="flex gap-6 p-6">
        
        {/* LEFT PANEL - Canvas Area (Sticky, No Scrollbar) */}
        <div className={`${isSidebarCollapsed ? 'flex-1' : 'flex-shrink-0 w-[600px]'} transition-all duration-300`}>
          <div className="sticky top-6">
            {/* Page Navigation Bar */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-t-xl px-4 py-3 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                {/* Left: Sidebar Toggle */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  className="text-blue-600 border-blue-300 hover:bg-blue-100"
                >
                  {isSidebarCollapsed ? '← Show Tools' : 'Hide Tools →'}
                </Button>
                
                {/* Center: Page Navigation */}
                <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-sm border">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={currentPageIndex === 0}
                    className="text-blue-600 hover:bg-blue-50 px-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <div className="text-sm font-medium text-blue-900 px-2">
                    Page {currentPageIndex + 1} / {ebook.chapters.length}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPageIndex === ebook.chapters.length - 1}
                    className="text-blue-600 hover:bg-blue-50 px-2"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>

                {/* Right: Mode Toggle */}
                <div className="flex items-center bg-white rounded-lg border border-blue-200 p-1 shadow-sm">
                  <button
                    onClick={() => setEditMode('edit')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                      editMode === 'edit'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setEditMode('preview')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                      editMode === 'preview'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {/* Chapter Info */}
              <div className="text-center">
                <div className="text-sm font-medium text-blue-900 truncate">
                  {ebook.chapters[currentPageIndex]?.title || `Chapter ${currentPageIndex + 1}`}
                </div>
                <div className="text-xs text-blue-600">
                  {currentDesignState.elements.length} design elements
                </div>
              </div>
            </div>

            {/* Page Navigator */}
            <div className="bg-white border-x border-blue-200">
              <PageNavigator
                currentPage={currentPageIndex}
                totalPages={ebook.chapters.length}
                chapters={ebook.chapters}
                onPageSelect={handlePageSelect}
                onPrevious={handlePreviousPage}
                onNext={handleNextPage}
                onAddEmptyPage={handleAddEmptyPage}
              />
            </div>

            {/* Canvas - Centered */}
            <div className="bg-neutral-100 border border-blue-200 rounded-b-xl p-8 flex items-center justify-center shadow-lg">
              <DesignCanvas
                designState={currentDesignState}
                designSettings={designSettings}
                ebook={ebook}
                currentChapterIndex={currentPageIndex}
                editMode={editMode}
                onUpdateElement={handleUpdateElement}
                onSelectElement={handleSelectElement}
                onDeleteElement={handleDeleteElement}
              />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL - All Options Expanded (No Internal Scrollbar) */}
        {!isSidebarCollapsed && (
          <div className="flex-1 max-w-[400px]">
            {/* Header Section */}
            <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-primary-500" />
                  Design Editor
                </h2>
              </div>

              {/* Backend Status */}
              <div className="mb-6">
                <BackendStatusIndicator />
              </div>

              {/* Quick Actions */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSave}
                    className="text-xs"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    Save
                  </Button>
                  <Button
                    variant={editMode === 'edit' ? 'default' : 'outline'}
                    size="sm"
                    onClick={handlePreview}
                    className={`text-xs ${
                      editMode === 'edit' 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'border-blue-300 text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    {editMode === 'edit' ? 'Preview' : 'Edit'}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleUndo}
                    disabled={historyIndex <= 0}
                    className="flex-1 text-xs"
                    title="Undo (Ctrl+Z)"
                  >
                    <Undo className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRedo}
                    disabled={historyIndex >= editHistory.length - 1}
                    className="flex-1 text-xs"
                    title="Redo (Ctrl+Y)"
                  >
                    <Redo className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateCurrentPageState({ snapToGrid: !currentDesignState.snapToGrid })}
                    className={`flex-1 text-xs ${currentDesignState.snapToGrid ? 'bg-primary-50 text-primary-600' : ''}`}
                    title="Snap to Grid"
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                </div>

                <div className="text-xs text-neutral-500 text-center pt-2 border-t">
                  Last saved: {lastSave.toLocaleTimeString()}
                </div>
              </div>
            </div>

            {/* Template Library - Fully Expanded */}
            <div className="bg-white rounded-xl border border-neutral-200 mb-6 shadow-sm">
              <TemplateLibrary
                onApplyTemplate={handleApplyTemplateToCurrentPage}
                onApplyToAllPages={handleApplyTemplateToAllPages}
                onApplyToSelectedPages={handleApplyTemplateToSelectedPages}
              />
            </div>

            {/* Design Toolbar - Fully Expanded */}
            <div className="bg-white rounded-xl border border-neutral-200 mb-6 shadow-sm">
              <DesignToolbar
                designState={currentDesignState}
                selectedElement={currentDesignState.elements.find(el => el.id === currentDesignState.selectedElementId)}
                onUpdateElement={handleUpdateElement}
                onAddElement={handleAddElement}
                onApplyFontToPage={handleApplyFontToPage}
              />
            </div>

            {/* AI Design Tools - Fully Expanded */}
            <div className="bg-white rounded-xl border border-neutral-200 mb-6 shadow-sm">
              <AIDesignTools
                ebook={ebook}
                designState={currentDesignState}
                onUpdateDesignState={(updates) => {
                  updateCurrentPageState(updates);
                }}
              />
            </div>

            {/* Batch Actions - Fully Expanded */}
            <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-6 shadow-sm">
              <h3 className="text-sm font-semibold text-neutral-900 mb-4">Apply Design</h3>
              <div className="space-y-2">
                <Button
                  variant="default"
                  className="w-full text-sm"
                  onClick={handleApplyToAllPages}
                >
                  Apply to All Pages
                </Button>
                <Button
                  variant="outline"
                  className="w-full text-sm"
                  onClick={handleApplyToChapter}
                >
                  Apply to Current Chapter
                </Button>
                <Button
                  variant="outline"
                  className="w-full text-sm"
                  onClick={handleApplyToSelected}
                >
                  Apply to Selected Pages...
                </Button>
              </div>
            </div>

            {/* Template Management - Fully Expanded */}
            <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-6 shadow-sm">
              <h3 className="text-sm font-semibold text-neutral-900 mb-4">Templates</h3>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={handleSaveTemplate}
                >
                  Save Template
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={handleLoadTemplate}
                  disabled={isLoadingTemplates}
                >
                  {isLoadingTemplates ? 'Loading...' : 'Load Template'}
                </Button>
              </div>

              <Button
                variant="outline"
                className="w-full text-sm mb-2"
                onClick={handleExport}
              >
                <FileDown className="w-4 h-4 mr-2" />
                Export Design
              </Button>
              <Button
                variant="ghost"
                className="w-full text-sm"
                onClick={handleResetPage}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset Page
              </Button>
            </div>

            {/* AI Provider Management - Demo Version */}
            <div className="bg-white rounded-xl border border-neutral-200 mb-6 shadow-sm">
              <div className="p-6 border-b border-neutral-200">
                <h3 className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  AI Provider Management (Demo)
                </h3>
                <p className="text-xs text-neutral-600 mt-1">
                  Explore AI provider features without backend setup
                </p>
              </div>

              {/* Tab Navigation */}
              <div className="px-6 pt-4 border-b border-neutral-200 overflow-x-auto">
                <div className="flex gap-1 min-w-max">
                  <button
                    onClick={() => setActiveAITab('settings')}
                    className={`px-3 py-2 text-xs font-medium rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                      activeAITab === 'settings'
                        ? 'bg-purple-100 text-purple-700 border-b-2 border-purple-600'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  <button
                    onClick={() => setActiveAITab('usage')}
                    className={`px-3 py-2 text-xs font-medium rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                      activeAITab === 'usage'
                        ? 'bg-purple-100 text-purple-700 border-b-2 border-purple-600'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Usage
                  </button>
                  <button
                    onClick={() => setActiveAITab('calculator')}
                    className={`px-3 py-2 text-xs font-medium rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                      activeAITab === 'calculator'
                        ? 'bg-purple-100 text-purple-700 border-b-2 border-purple-600'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <Calculator className="w-4 h-4" />
                    Cost
                  </button>
                  <button
                    onClick={() => setActiveAITab('comparison')}
                    className={`px-3 py-2 text-xs font-medium rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                      activeAITab === 'comparison'
                        ? 'bg-purple-100 text-purple-700 border-b-2 border-purple-600'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <GitCompare className="w-4 h-4" />
                    Compare
                  </button>
                  <button
                    onClick={() => setActiveAITab('humanization')}
                    className={`px-3 py-2 text-xs font-medium rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                      activeAITab === 'humanization'
                        ? 'bg-purple-100 text-purple-700 border-b-2 border-purple-600'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <Wand2 className="w-4 h-4" />
                    Humanize
                  </button>
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeAITab === 'settings' && <AIProviderSettings />}
                {activeAITab === 'usage' && <UsageDashboard />}
                {activeAITab === 'calculator' && <CostCalculator />}
                {activeAITab === 'comparison' && <ModelComparison />}
                {activeAITab === 'humanization' && <ContentHumanization />}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};