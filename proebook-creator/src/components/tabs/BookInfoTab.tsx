import React, { useState } from 'react';
import { Card, Input, Button } from '../ui';
import { EbookData } from '@/lib/types';

interface BookInfoTabProps {
  ebook: EbookData;
  onUpdate: (updates: Partial<EbookData>) => void;
}

export const BookInfoTab: React.FC<BookInfoTabProps> = ({ ebook, onUpdate }) => {
  const [editedData, setEditedData] = useState({
    title: ebook.title,
    subtitle: ebook.subtitle,
    description: ebook.description,
  });

  const handleSave = () => {
    onUpdate(editedData);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-xl animate-slide-up">
      <div className="space-y-md">
        <Input
          label="Book Title"
          value={editedData.title}
          onChange={(e) => setEditedData({ ...editedData, title: (e.target as HTMLInputElement).value })}
          className="text-subtitle"
        />

        <Input
          label="Subtitle"
          value={editedData.subtitle}
          onChange={(e) => setEditedData({ ...editedData, subtitle: (e.target as HTMLInputElement).value })}
        />

        <Input
          label="Book Description"
          value={editedData.description}
          onChange={(e) => setEditedData({ ...editedData, description: (e.target as HTMLTextAreaElement).value })}
          isTextarea
        />

        <div className="flex justify-end">
          <Button onClick={handleSave} variant="primary">
            Save Changes
          </Button>
        </div>
      </div>

      <div>
        <h3 className="text-subtitle mb-md text-neutral-900">Metadata</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
          <Card className="p-lg">
            <div className="text-small text-neutral-500 mb-1">Word Count</div>
            <div className="text-large font-semibold text-neutral-900">{ebook.wordCount.toLocaleString()}</div>
          </Card>

          <Card className="p-lg">
            <div className="text-small text-neutral-500 mb-1">Chapter Count</div>
            <div className="text-large font-semibold text-neutral-900">{ebook.chapterCount}</div>
          </Card>

          <Card className="p-lg">
            <div className="text-small text-neutral-500 mb-1">Category</div>
            <div className="text-large font-semibold text-neutral-900">{ebook.metadata.category}</div>
          </Card>

          <Card className="p-lg">
            <div className="text-small text-neutral-500 mb-1">Readability Score</div>
            <div className="text-large font-semibold text-neutral-900">{ebook.metadata.readabilityScore || 'N/A'}</div>
          </Card>
        </div>
      </div>

      {ebook.alternativeTitles && ebook.alternativeTitles.length > 0 && (
        <div>
          <h3 className="text-subtitle mb-md text-neutral-900">Alternative Title Suggestions</h3>
          <div className="grid grid-cols-1 gap-md">
            {ebook.alternativeTitles.map((title, index) => (
              <Card
                key={index}
                className="p-lg cursor-pointer transition-all"
                interactive
                onClick={() => setEditedData({ ...editedData, title })}
              >
                <div className="flex justify-between items-center">
                  <div className="text-body text-neutral-900">{title}</div>
                  <Button
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditedData({ ...editedData, title });
                    }}
                    className="h-10 px-md text-small"
                  >
                    Use This
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
