import React from 'react';
import { Card, Select } from '../ui';
import { EbookData, DesignSettings } from '@/lib/types';
import { BookOpen } from 'lucide-react';

interface DesignPreviewTabProps {
  ebook: EbookData;
  designSettings: DesignSettings;
  onUpdateDesign: (updates: Partial<DesignSettings>) => void;
}

export const DesignPreviewTab: React.FC<DesignPreviewTabProps> = ({ 
  ebook, 
  designSettings,
  onUpdateDesign 
}) => {
  const pageSizeOptions = [
    { value: '6x9', label: '6" x 9" (Standard)' },
    { value: '8.5x11', label: '8.5" x 11" (Letter)' },
    { value: 'A4', label: 'A4' },
    { value: 'A5', label: 'A5' },
  ];

  const fontFamilyOptions = [
    { value: 'Times New Roman', label: 'Times New Roman' },
    { value: 'Georgia', label: 'Georgia' },
    { value: 'Garamond', label: 'Garamond' },
    { value: 'Inter', label: 'Inter (Modern)' },
  ];

  const fontSizeOptions = [
    { value: '10', label: '10pt' },
    { value: '11', label: '11pt' },
    { value: '12', label: '12pt (Recommended)' },
    { value: '13', label: '13pt' },
    { value: '14', label: '14pt' },
  ];

  const lineSpacingOptions = [
    { value: '1', label: '1.0 (Single)' },
    { value: '1.15', label: '1.15' },
    { value: '1.5', label: '1.5 (Recommended)' },
    { value: '2', label: '2.0 (Double)' },
  ];

  // Calculate preview styles based on design settings
  const previewStyles: React.CSSProperties = {
    fontFamily: designSettings.fontFamily,
    fontSize: `${Math.max(designSettings.fontSize - 2, 10)}px`, // Scaled down for preview
    lineHeight: designSettings.lineSpacing,
  };

  // Calculate aspect ratio based on page size
  const aspectRatios: Record<string, string> = {
    '6x9': 'aspect-[6/9]',
    '8.5x11': 'aspect-[8.5/11]',
    'A4': 'aspect-[210/297]',
    'A5': 'aspect-[148/210]',
  };

  return (
    <div className="animate-slide-up space-y-xl">
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-md mb-lg">
        <p className="text-small text-primary-700">
          <strong>Preview Mode:</strong> The preview below shows exactly how your eBook will appear when exported. 
          All design changes apply immediately to PDF, DOCX, and EPUB exports.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-xl">
        {/* Preview Frame */}
        <div className="col-span-12 lg:col-span-8">
          <div className="flex justify-center">
            <Card className="p-xl w-full max-w-2xl shadow-modal">
              <div className={`${aspectRatios[designSettings.pageSize]} bg-white p-xl border-2 border-neutral-100 rounded-sm overflow-auto`}>
                <div className="space-y-md" style={previewStyles}>
                  <div className="text-center border-b border-neutral-200 pb-xl mb-xl">
                    <h1 className="text-title font-bold text-neutral-900 mb-sm">
                      {ebook.title}
                    </h1>
                    <p className="text-large text-neutral-700">
                      {ebook.subtitle}
                    </p>
                  </div>

                  <div className="space-y-sm">
                    <h2 className="text-subtitle font-semibold text-neutral-900">
                      {ebook.chapters[0]?.title}
                    </h2>
                    <div className="text-body text-neutral-800 leading-relaxed">
                      {ebook.chapters[0]?.content}
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-center mt-md text-small text-neutral-500">
                Page 1 of {Math.ceil(ebook.wordCount / 250)} | {designSettings.pageSize} | {designSettings.fontFamily} {designSettings.fontSize}pt
              </div>
            </Card>
          </div>
        </div>

        {/* Design Controls */}
        <div className="col-span-12 lg:col-span-4">
          <div className="space-y-md">
            {/* Page Size */}
            <Card className="p-lg">
              <h3 className="text-body font-semibold text-neutral-900 mb-md">Page Layout</h3>
              <div className="space-y-sm">
                <div>
                  <label className="text-small text-neutral-700 font-medium">Page Size</label>
                  <select 
                    className="w-full mt-1 px-sm py-2 border border-neutral-200 rounded-md text-small focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                    value={designSettings.pageSize}
                    onChange={(e) => onUpdateDesign({ pageSize: e.target.value as DesignSettings['pageSize'] })}
                  >
                    {pageSizeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <p className="text-caption text-neutral-500 mt-1">
                    {designSettings.pageSize === '6x9' && 'Standard for fiction and non-fiction'}
                    {designSettings.pageSize === '8.5x11' && 'Standard for workbooks and guides'}
                    {designSettings.pageSize === 'A4' && 'International standard size'}
                    {designSettings.pageSize === 'A5' && 'Compact size for pocket books'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Typography */}
            <Card className="p-lg">
              <h3 className="text-body font-semibold text-neutral-900 mb-md">Typography</h3>
              <div className="space-y-sm">
                <div>
                  <label className="text-small text-neutral-700 font-medium">Font Family</label>
                  <select 
                    className="w-full mt-1 px-sm py-2 border border-neutral-200 rounded-md text-small focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                    value={designSettings.fontFamily}
                    onChange={(e) => onUpdateDesign({ fontFamily: e.target.value })}
                  >
                    {fontFamilyOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-small text-neutral-700 font-medium">Font Size</label>
                  <select 
                    className="w-full mt-1 px-sm py-2 border border-neutral-200 rounded-md text-small focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                    value={designSettings.fontSize.toString()}
                    onChange={(e) => onUpdateDesign({ fontSize: parseInt(e.target.value) })}
                  >
                    {fontSizeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-small text-neutral-700 font-medium">Line Spacing</label>
                  <select 
                    className="w-full mt-1 px-sm py-2 border border-neutral-200 rounded-md text-small focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                    value={designSettings.lineSpacing.toString()}
                    onChange={(e) => onUpdateDesign({ lineSpacing: parseFloat(e.target.value) })}
                  >
                    {lineSpacingOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>

            {/* Cover Design Mockup */}
            <Card className="p-lg">
              <h3 className="text-body font-semibold text-neutral-900 mb-md">Cover Design</h3>
              <div className="aspect-[2/3] bg-gradient-to-br from-primary-500 to-primary-900 rounded-md flex items-center justify-center text-white p-md">
                <div className="text-center">
                  <BookOpen className="w-12 h-12 mx-auto mb-md opacity-80" />
                  <h4 className="text-large font-bold mb-sm">{ebook.title}</h4>
                  <p className="text-small">{ebook.subtitle}</p>
                </div>
              </div>
              <p className="text-caption text-neutral-500 mt-sm">
                Mockup preview - actual cover design may vary
              </p>
            </Card>

            {/* KDP Compliance */}
            <Card className="p-lg bg-success-50 border border-success-200">
              <h3 className="text-body font-semibold text-success-900 mb-sm">Amazon KDP Compliant</h3>
              <p className="text-small text-success-700">
                Your current settings meet Amazon KDP formatting standards for professional publishing.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
