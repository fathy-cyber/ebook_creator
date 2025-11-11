import { useState } from 'react';
import { Toaster } from 'sonner';
import { Navigation } from './components/Navigation';
import { InputForm } from './components/InputForm';
import { Tabs } from './components/ui';
import { BookInfoTab, OutlineTab, ChaptersTab, AdvancedDesignEditor, ExportTab } from './components/tabs';
import { EbookData, Project, TabType, DesignSettings } from './lib/types';
import { api } from './lib/api';
import './App.css';

function App() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [project, setProject] = useState<Project | null>(null);
  const [ebook, setEbook] = useState<EbookData | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('book-info');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [designSettings, setDesignSettings] = useState<DesignSettings>({
    pageSize: '6x9',
    fontFamily: 'Times New Roman',
    fontSize: 12,
    lineSpacing: 1.5,
    margins: {
      top: 15,
      bottom: 15,
      left: 20,
      right: 15,
    },
  });

  const handleGenerate = async (formData: any) => {
    setIsGenerating(true);
    setProgress(0);

    // Simulate progressive loading
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);

    try {
      const result = await api.generateEbook(formData);
      setProject(result.project);
      setEbook(result.ebook);
      setProgress(100);
      
      // Small delay to show 100% before switching
      setTimeout(() => {
        setIsGenerating(false);
      }, 500);
    } catch (error) {
      console.error('Generation failed:', error);
      setIsGenerating(false);
      clearInterval(progressInterval);
    }
  };

  const handleUpdateEbook = async (updates: Partial<EbookData>) => {
    if (!ebook) return;
    
    try {
      const updatedEbook = { ...ebook, ...updates };
      setEbook(updatedEbook);
    } catch (error) {
      console.error('Update failed:', error);
    }
  };

  const handleUpdateDesign = (updates: Partial<DesignSettings>) => {
    setDesignSettings((prev) => ({ ...prev, ...updates }));
  };

  const handleExport = async (format: 'docx' | 'pdf' | 'epub') => {
    if (!ebook) {
      console.error('[Export] No ebook data available');
      setExportError('No eBook data available. Please generate an eBook first.');
      return;
    }
    
    setIsExporting(true);
    setExportError(null);
    setExportSuccess(null);
    
    try {
      console.log(`[App] Starting ${format.toUpperCase()} export with design settings:`, designSettings);
      const blob = await api.exportEbook(ebook.id, format, ebook, designSettings);
      console.log(`[App] Export successful, blob size: ${blob.size} bytes, type: ${blob.type}`);
      
      // Verify blob is valid
      if (!blob || blob.size === 0) {
        throw new Error('Generated file is empty');
      }
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ebook.title}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      console.log(`[App] ${format.toUpperCase()} download triggered successfully`);
      
      // Show success message
      setExportSuccess(`${format.toUpperCase()} exported successfully! Check your downloads folder.`);
      setExportError(null);
      
      // Clear success message after 5 seconds
      setTimeout(() => setExportSuccess(null), 5000);
    } catch (error) {
      console.error('[App] Export failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setExportError(`Export failed: ${errorMessage}. Please try again or contact support if the issue persists.`);
      setExportSuccess(null);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-page">
      <Toaster 
        position="top-right" 
        richColors 
        closeButton 
        expand={true}
        toastOptions={{
          style: { zIndex: 9999 }
        }}
      />
      <Navigation 
        onNewProject={() => {
          if (window.confirm('Start a new project? Your current work will be lost unless you exported it.')) {
            window.location.reload();
          }
        }}
        hasActiveProject={!!ebook}
      />

      {!ebook ? (
        <InputForm
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          progress={progress}
        />
      ) : (
        <div className="animate-fade-in">
          <div className="sticky top-[72px] z-40 bg-background-page">
            <div className="container mx-auto">
              <Tabs activeTab={activeTab} onTabChange={setActiveTab} />
            </div>
          </div>

          {/* Design Preview - Full Height Layout */}
          {activeTab === 'design-preview' && (
            <div className="h-[calc(100vh-64px)]">
              <AdvancedDesignEditor 
                ebook={ebook} 
                designSettings={designSettings}
                onUpdateDesign={handleUpdateDesign}
                onUpdateEbook={handleUpdateEbook}
              />
            </div>
          )}

          {/* Other Tabs - Standard Layout */}
          {activeTab !== 'design-preview' && (
            <div className="container mx-auto px-xl py-2xl">
              {activeTab === 'book-info' && (
                <BookInfoTab ebook={ebook} onUpdate={handleUpdateEbook} />
              )}
              {activeTab === 'outline' && <OutlineTab ebook={ebook} />}
              {activeTab === 'chapters' && (
                <ChaptersTab ebook={ebook} onUpdate={handleUpdateEbook} />
              )}
              {activeTab === 'export' && (
                <ExportTab 
                  ebook={ebook} 
                  onExport={handleExport}
                  isExporting={isExporting}
                  exportError={exportError}
                  exportSuccess={exportSuccess}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="bg-background-surface border-t border-neutral-200 py-xl mt-3xl">
        <div className="container mx-auto px-xl text-center text-small text-neutral-500">
          ProEbook Creator - Transform Your Ideas into Complete eBooks
        </div>
      </footer>
    </div>
  );
}

export default App;
