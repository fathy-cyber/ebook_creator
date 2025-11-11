import React from 'react';
import { Card } from '../ui';
import { EbookData } from '@/lib/types';
import { FileText } from 'lucide-react';

interface OutlineTabProps {
  ebook: EbookData;
}

export const OutlineTab: React.FC<OutlineTabProps> = ({ ebook }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-xl animate-slide-up">
      <div>
        <h2 className="text-subtitle text-neutral-900 mb-sm">Table of Contents</h2>
        <p className="text-body text-neutral-700">
          {ebook.outline.length} chapters with detailed section breakdown
        </p>
      </div>

      <div className="space-y-md">
        {ebook.outline.map((item) => (
          <Card key={item.id} className="p-lg">
            <div className="flex items-start gap-md">
              <div className="flex-shrink-0 w-12 h-12 rounded-md bg-primary-50 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary-500" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-sm mb-sm">
                  <span className="text-small font-semibold text-primary-500">
                    Chapter {item.chapterNumber}
                  </span>
                  <span className="text-small text-neutral-500">
                    ~{item.estimatedLength} words
                  </span>
                </div>
                
                <h3 className="text-large font-semibold text-neutral-900 mb-sm">
                  {item.title}
                </h3>
                
                <ul className="space-y-1">
                  {item.sections.map((section, idx) => (
                    <li key={idx} className="text-body text-neutral-700 flex items-start">
                      <span className="mr-2">•</span>
                      <span>{section}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
