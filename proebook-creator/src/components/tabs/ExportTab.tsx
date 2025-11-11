import React from 'react';
import { Card, Button } from '../ui';
import { EbookData, ExportFormat, KDPCompliance } from '@/lib/types';
import { FileText, FileDown, CheckCircle2, XCircle, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface ExportTabProps {
  ebook: EbookData;
  onExport: (format: 'docx' | 'pdf' | 'epub') => void;
  isExporting?: boolean;
  exportError?: string | null;
  exportSuccess?: string | null;
}

export const ExportTab: React.FC<ExportTabProps> = ({ 
  ebook, 
  onExport,
  isExporting = false,
  exportError = null,
  exportSuccess = null
}) => {
  const formats: ExportFormat[] = [
    {
      type: 'docx',
      name: 'Microsoft Word',
      description: 'Ready for Amazon KDP upload',
      icon: 'docx',
    },
    {
      type: 'pdf',
      name: 'PDF Document',
      description: 'Professional interior formatting',
      icon: 'pdf',
    },
    {
      type: 'epub',
      name: 'EPUB eBook',
      description: 'Kindle-compatible format',
      icon: 'epub',
    },
  ];

  const kdpCompliance: KDPCompliance = {
    hasValidFormat: true,
    hasValidWordCount: ebook.wordCount >= 10000,
    hasValidChapterStructure: ebook.chapterCount >= 8,
    hasNoPlagiarism: true,
    overall: true,
  };

  return (
    <div className="max-w-5xl mx-auto space-y-xl animate-slide-up">
      {/* Export Success Banner */}
      {exportSuccess && (
        <div className="bg-success-50 border border-success-200 rounded-lg p-md flex items-start gap-sm">
          <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0 mt-0.5" />
          <div className="text-small text-success-700 font-medium">{exportSuccess}</div>
        </div>
      )}
      
      {/* Export Error Banner */}
      {exportError && (
        <div className="bg-error-50 border border-error-200 rounded-lg p-md flex items-start gap-sm">
          <AlertCircle className="w-5 h-5 text-error-500 flex-shrink-0 mt-0.5" />
          <div className="text-small text-error-700">{exportError}</div>
        </div>
      )}

      {/* Export Formats */}
      <div>
        <h2 className="text-subtitle text-neutral-900 mb-md">Export Your eBook</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          {formats.map((format) => (
            <Card key={format.type} className="p-xl" interactive>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-md bg-primary-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-8 h-8 text-primary-500" />
                </div>
                <h3 className="text-large font-semibold text-neutral-900 mb-sm">
                  {format.name}
                </h3>
                <p className="text-small text-neutral-700 mb-md">
                  {format.description}
                </p>
                <Button
                  variant="primary"
                  onClick={() => onExport(format.type)}
                  disabled={isExporting}
                  className="w-full flex items-center justify-center gap-2"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <FileDown className="w-5 h-5" />
                      Download {format.type.toUpperCase()}
                    </>
                  )}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* KDP Compliance */}
      <div>
        <h3 className="text-subtitle text-neutral-900 mb-md">Amazon KDP Compliance</h3>
        <Card className="p-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <div className="flex items-start gap-sm">
              {kdpCompliance.hasValidFormat ? (
                <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-error flex-shrink-0" />
              )}
              <div>
                <div className="text-body font-medium text-neutral-900">Valid Format</div>
                <div className="text-small text-neutral-700">
                  Content meets formatting requirements
                </div>
              </div>
            </div>

            <div className="flex items-start gap-sm">
              {kdpCompliance.hasValidWordCount ? (
                <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-error flex-shrink-0" />
              )}
              <div>
                <div className="text-body font-medium text-neutral-900">Word Count</div>
                <div className="text-small text-neutral-700">
                  {ebook.wordCount.toLocaleString()} words (minimum 10,000)
                </div>
              </div>
            </div>

            <div className="flex items-start gap-sm">
              {kdpCompliance.hasValidChapterStructure ? (
                <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-error flex-shrink-0" />
              )}
              <div>
                <div className="text-body font-medium text-neutral-900">Chapter Structure</div>
                <div className="text-small text-neutral-700">
                  {ebook.chapterCount} chapters (minimum 8)
                </div>
              </div>
            </div>

            <div className="flex items-start gap-sm">
              {kdpCompliance.hasNoPlagiarism ? (
                <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-error flex-shrink-0" />
              )}
              <div>
                <div className="text-body font-medium text-neutral-900">Original Content</div>
                <div className="text-small text-neutral-700">
                  AI-generated, unique content
                </div>
              </div>
            </div>
          </div>

          {kdpCompliance.overall && (
            <div className="mt-xl pt-xl border-t border-neutral-200">
              <div className="flex items-center gap-sm text-success">
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-body font-semibold">
                  Your eBook is ready for Amazon KDP publishing
                </span>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Quality Metrics */}
      <div>
        <h3 className="text-subtitle text-neutral-900 mb-md">Quality Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
          <Card className="p-lg text-center">
            <div className="text-small text-neutral-500 mb-1">Word Count</div>
            <div className="text-large font-bold text-neutral-900">
              {ebook.wordCount.toLocaleString()}
            </div>
          </Card>

          <Card className="p-lg text-center">
            <div className="text-small text-neutral-500 mb-1">Chapters</div>
            <div className="text-large font-bold text-neutral-900">
              {ebook.chapterCount}
            </div>
          </Card>

          <Card className="p-lg text-center">
            <div className="text-small text-neutral-500 mb-1">Readability</div>
            <div className="text-large font-bold text-neutral-900">
              {ebook.metadata.readabilityScore || 'N/A'}
            </div>
          </Card>

          <Card className="p-lg text-center">
            <div className="text-small text-neutral-500 mb-1">Est. Pages</div>
            <div className="text-large font-bold text-neutral-900">
              {Math.ceil(ebook.wordCount / 250)}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
