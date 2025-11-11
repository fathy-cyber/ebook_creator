import React, { useState } from 'react';
import { Card, Button } from '../ui';
import { EbookData } from '@/lib/types';
import { ChevronLeft, ChevronRight, Sparkles, RotateCcw } from 'lucide-react';
import { api } from '@/lib/api';

interface ChaptersTabProps {
  ebook: EbookData;
  onUpdate: (updates: Partial<EbookData>) => void;
}

export const ChaptersTab: React.FC<ChaptersTabProps> = ({ ebook, onUpdate }) => {
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [isHumanizing, setIsHumanizing] = useState(false);
  const [originalContent, setOriginalContent] = useState<string | null>(null);
  const currentChapter = ebook.chapters[currentChapterIndex];

  const handlePrevious = () => {
    if (currentChapterIndex > 0) {
      setCurrentChapterIndex(currentChapterIndex - 1);
      setOriginalContent(null); // Reset original content when changing chapters
    }
  };

  const handleNext = () => {
    if (currentChapterIndex < ebook.chapters.length - 1) {
      setCurrentChapterIndex(currentChapterIndex + 1);
      setOriginalContent(null); // Reset original content when changing chapters
    }
  };

  const handleHumanize = async () => {
    try {
      setIsHumanizing(true);
      
      // Store original content for undo
      setOriginalContent(currentChapter.content);
      
      // Call humanization API
      const humanizedContent = await api.humanizeChapter(
        currentChapter.id,
        currentChapter.content
      );
      
      // Update the chapter with humanized content
      const updatedChapters = [...ebook.chapters];
      updatedChapters[currentChapterIndex] = {
        ...currentChapter,
        content: humanizedContent,
      };
      
      onUpdate({ chapters: updatedChapters });
    } catch (error) {
      console.error('Humanization failed:', error);
    } finally {
      setIsHumanizing(false);
    }
  };

  const handleUndo = () => {
    if (originalContent) {
      // Restore original content
      const updatedChapters = [...ebook.chapters];
      updatedChapters[currentChapterIndex] = {
        ...currentChapter,
        content: originalContent,
      };
      
      onUpdate({ chapters: updatedChapters });
      setOriginalContent(null);
    }
  };

  return (
    <div className="animate-slide-up">
      <div className="grid grid-cols-12 gap-xl">
        {/* Chapter Navigation Sidebar */}
        <div className="col-span-12 lg:col-span-3">
          <Card className="p-md sticky top-24">
            <h3 className="text-body font-semibold text-neutral-900 mb-md">Chapters</h3>
            <div className="space-y-1">
              {ebook.chapters.map((chapter, index) => (
                <button
                  key={chapter.id}
                  onClick={() => {
                    setCurrentChapterIndex(index);
                    setOriginalContent(null); // Reset on chapter change
                  }}
                  className={`w-full text-left px-sm py-sm rounded-md text-small transition-all ${
                    index === currentChapterIndex
                      ? 'bg-primary-50 text-primary-500 font-medium'
                      : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-caption">{chapter.number}</span>
                    <span className="truncate">{chapter.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Chapter Content */}
        <div className="col-span-12 lg:col-span-9">
          <Card className="p-xl">
            {/* Chapter Header with Humanize Button */}
            <div className="mb-xl">
              <div className="flex items-start justify-between mb-sm">
                <div className="flex-1">
                  <div className="text-small text-primary-500 font-medium mb-sm">
                    Chapter {currentChapter.number}
                  </div>
                  <h2 className="text-subtitle text-neutral-900 mb-sm">
                    {currentChapter.title}
                  </h2>
                  <div className="text-small text-neutral-500">
                    {currentChapter.wordCount} words
                  </div>
                </div>
                
                <div className="flex gap-sm ml-md">
                  {originalContent && (
                    <Button
                      variant="secondary"
                      onClick={handleUndo}
                      className="flex items-center gap-2 text-small"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Undo
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    onClick={handleHumanize}
                    disabled={isHumanizing}
                    className="flex items-center gap-2 text-small"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isHumanizing ? 'Humanizing...' : 'Humanize'}
                  </Button>
                </div>
              </div>

              {/* Humanization Info Banner */}
              {originalContent && !isHumanizing && (
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-sm mb-md">
                  <p className="text-small text-primary-700">
                    Content has been humanized to appear more natural and conversational. 
                    Click "Undo" to restore the original version.
                  </p>
                </div>
              )}

              {isHumanizing && (
                <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-sm mb-md">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
                    <p className="text-small text-neutral-700">
                      Rewriting content to sound more human and natural...
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="prose max-w-none">
              <div className="text-body text-neutral-900 leading-relaxed whitespace-pre-wrap">
                {currentChapter.content}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center mt-xl pt-xl border-t border-neutral-200">
              <Button
                variant="secondary"
                onClick={handlePrevious}
                disabled={currentChapterIndex === 0}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="w-5 h-5" />
                Previous
              </Button>

              <span className="text-small text-neutral-500">
                {currentChapterIndex + 1} of {ebook.chapters.length}
              </span>

              <Button
                variant="secondary"
                onClick={handleNext}
                disabled={currentChapterIndex === ebook.chapters.length - 1}
                className="flex items-center gap-2"
              >
                Next
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
