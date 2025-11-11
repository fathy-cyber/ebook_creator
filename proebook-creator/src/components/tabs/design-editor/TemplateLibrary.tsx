import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { 
  templateLibrary, 
  templateCategories, 
  TemplateCategory, 
  TemplateDefinition 
} from '@/lib/templateLibrary';
import { Button } from '@/components/ui';
import { 
  Sparkles, 
  Search, 
  Check,
  Palette,
  FileText,
  BookOpen,
  Lightbulb,
  Briefcase,
  BookMarked,
  Wrench,
  Newspaper
} from 'lucide-react';

interface TemplateLibraryProps {
  onApplyTemplate: (template: TemplateDefinition) => void;
  onApplyToAllPages?: (template: TemplateDefinition) => void;
  onApplyToSelectedPages?: (template: TemplateDefinition) => void;
}

// Category icon mapping
const categoryIcons: Record<TemplateCategory, React.ComponentType<{ className?: string }>> = {
  modern: Sparkles,
  classic: BookMarked,
  academic: FileText,
  creative: Palette,
  business: Briefcase,
  fiction: BookOpen,
  technical: Wrench,
  magazine: Newspaper,
};

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  onApplyTemplate,
  onApplyToAllPages,
  onApplyToSelectedPages,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Filter templates based on category and search
  const filteredTemplates = useMemo(() => {
    let filtered = templateLibrary;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.useCase.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [selectedCategory, searchQuery]);

  const handleApplyToCurrentPage = (template: TemplateDefinition) => {
    onApplyTemplate(template);
    setSelectedTemplate(template.id);
    toast.success(`"${template.name}" applied to current page`, { duration: 2000 });
  };

  const handleApplyToAllPages = (template: TemplateDefinition) => {
    if (onApplyToAllPages) {
      onApplyToAllPages(template);
      setSelectedTemplate(template.id);
      toast.success(`"${template.name}" applied to all pages`, { duration: 2000 });
    }
  };

  const handleApplyToSelectedPages = (template: TemplateDefinition) => {
    if (onApplyToSelectedPages) {
      onApplyToSelectedPages(template);
      setSelectedTemplate(template.id);
    }
  };

  return (
    <div className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 border-b border-purple-200">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-purple-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-purple-600" />
            Template Library
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-purple-600"
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </Button>
        </div>
        <p className="text-xs text-purple-700">
          Choose from {templateLibrary.length} professional templates
        </p>
      </div>

      {isExpanded && (
        <>
          {/* Search Bar */}
          <div className="mb-3 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
            />
          </div>

          {/* Category Filter */}
          <div className="mb-4 flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-purple-700 hover:bg-purple-100 border border-purple-200'
              }`}
            >
              All ({templateLibrary.length})
            </button>
            {templateCategories.map(cat => {
              const Icon = categoryIcons[cat.id as TemplateCategory];
              const count = templateLibrary.filter(t => t.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id as TemplateCategory)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                    selectedCategory === cat.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-white text-purple-700 hover:bg-purple-100 border border-purple-200'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {/* Templates Grid */}
          <div className="max-h-96 overflow-y-auto space-y-3 pr-2" style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#a855f7 #f3e8ff'
          }}>
            {filteredTemplates.length > 0 ? (
              filteredTemplates.map(template => {
                const CategoryIcon = categoryIcons[template.category];
                const isSelected = selectedTemplate === template.id;
                
                return (
                  <div
                    key={template.id}
                    className={`bg-white rounded-lg border-2 transition-all ${
                      isSelected 
                        ? 'border-purple-500 shadow-lg' 
                        : 'border-purple-100 hover:border-purple-300 shadow-sm hover:shadow-md'
                    }`}
                  >
                    {/* Template Preview */}
                    <div 
                      className="relative h-32 rounded-t-lg overflow-hidden cursor-pointer"
                      style={{ 
                        backgroundColor: template.backgroundColor,
                        backgroundImage: `linear-gradient(135deg, ${template.colorPalette.background} 0%, ${template.backgroundColor} 100%)`
                      }}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      {/* Mini preview of template */}
                      <div className="absolute inset-0 p-4 flex flex-col justify-center">
                        <div 
                          className="font-bold mb-2 text-xs truncate"
                          style={{ 
                            fontFamily: template.fontPairing.title,
                            color: template.colorPalette.primary
                          }}
                        >
                          Chapter Title
                        </div>
                        <div 
                          className="text-xs leading-relaxed line-clamp-3"
                          style={{ 
                            fontFamily: template.fontPairing.body,
                            color: template.colorPalette.text
                          }}
                        >
                          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.
                        </div>
                      </div>
                      
                      {/* Selected indicator */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 bg-purple-600 rounded-full p-1">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Template Info */}
                    <div className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm text-gray-900 flex items-center gap-1.5">
                            <CategoryIcon className="w-3.5 h-3.5 text-purple-600" />
                            {template.name}
                          </h4>
                          <p className="text-xs text-gray-500 mt-0.5 capitalize">
                            {template.category}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                        {template.description}
                      </p>

                      <div className="text-xs text-purple-700 mb-3 bg-purple-50 p-2 rounded">
                        <span className="font-medium">Use case:</span> {template.useCase}
                      </div>

                      {/* Font Preview */}
                      <div className="mb-3 p-2 bg-gray-50 rounded text-xs">
                        <div className="font-medium text-gray-700 mb-1">Fonts:</div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <span style={{ fontFamily: template.fontPairing.title }} className="truncate">
                            {template.fontPairing.title}
                          </span>
                          <span className="text-gray-400">+</span>
                          <span style={{ fontFamily: template.fontPairing.body }} className="truncate">
                            {template.fontPairing.body}
                          </span>
                        </div>
                      </div>

                      {/* Color Palette Preview */}
                      <div className="mb-3">
                        <div className="text-xs font-medium text-gray-700 mb-1.5">Colors:</div>
                        <div className="flex gap-1.5">
                          {Object.entries(template.colorPalette).map(([key, color]) => (
                            <div
                              key={key}
                              className="flex-1 h-6 rounded border border-gray-200"
                              style={{ backgroundColor: color }}
                              title={`${key}: ${color}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-1.5">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleApplyToCurrentPage(template)}
                          className="w-full text-xs bg-purple-600 hover:bg-purple-700"
                        >
                          Apply to Current Page
                        </Button>
                        
                        {onApplyToAllPages && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApplyToAllPages(template)}
                            className="w-full text-xs border-purple-300 text-purple-700 hover:bg-purple-50"
                          >
                            Apply to All Pages
                          </Button>
                        )}
                        
                        {onApplyToSelectedPages && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApplyToSelectedPages(template)}
                            className="w-full text-xs text-purple-600 hover:bg-purple-50"
                          >
                            Apply to Selected Pages...
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Search className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-sm">No templates found</p>
                <p className="text-xs mt-1">Try adjusting your search or filter</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
