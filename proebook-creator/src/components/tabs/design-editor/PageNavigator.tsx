import React, { useState } from 'react';
import { Chapter } from '@/lib/types';
import { Button } from '@/components/ui';
import { ChevronLeft, ChevronRight, BookOpen, ChevronDown, FilePlus } from 'lucide-react';

interface PageNavigatorProps {
  currentPage: number;
  totalPages: number;
  chapters: Chapter[];
  onPageSelect: (pageIndex: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onAddEmptyPage?: () => void;
}

export const PageNavigator: React.FC<PageNavigatorProps> = ({
  currentPage,
  totalPages,
  chapters,
  onPageSelect,
  onPrevious,
  onNext,
  onAddEmptyPage,
}) => {
  const [showPageList, setShowPageList] = useState(false);
  const [jumpToPage, setJumpToPage] = useState('');

  const handleJumpToPage = () => {
    const pageNum = parseInt(jumpToPage);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageSelect(pageNum - 1);
      setJumpToPage('');
    } else {
      alert(`Please enter a valid page number between 1 and ${totalPages}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleJumpToPage();
    }
  };

  return (
    <div className="bg-white border-b border-neutral-200 px-4 py-2">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Previous Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onPrevious}
          disabled={currentPage === 0}
          className="text-xs"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Previous
        </Button>

        {/* Center: Page Info and Jump */}
        <div className="flex items-center gap-3">
          {/* Current Page Indicator */}
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-neutral-500" />
            <span className="text-sm font-medium text-neutral-700">
              Page {currentPage + 1} of {totalPages}
            </span>
          </div>

          {/* Jump to Page */}
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max={totalPages}
              value={jumpToPage}
              onChange={(e) => setJumpToPage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Jump..."
              className="w-20 px-2 py-1 text-xs border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleJumpToPage}
              disabled={!jumpToPage}
              className="text-xs"
            >
              Go
            </Button>
          </div>

          {/* Add Empty Page Button */}
          {onAddEmptyPage && (
            <Button
              variant="outline"
              size="sm"
              onClick={onAddEmptyPage}
              className="text-xs bg-green-50 border-green-300 text-green-700 hover:bg-green-100"
              title="Add empty page before current page"
            >
              <FilePlus className="w-4 h-4 mr-1" />
              Add Page
            </Button>
          )}

          {/* Chapter Dropdown */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPageList(!showPageList)}
              className="text-xs"
            >
              Chapters
              <ChevronDown className="w-3 h-3 ml-1" />
            </Button>

            {showPageList && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowPageList(false)}
                />
                <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-neutral-200 rounded-lg shadow-lg z-20 max-h-96 overflow-y-auto">
                  <div className="p-2 border-b border-neutral-200 bg-neutral-50">
                    <h3 className="text-xs font-semibold text-neutral-700 uppercase">
                      All Chapters ({totalPages})
                    </h3>
                  </div>
                  <div className="p-1">
                    {chapters.map((chapter, index) => (
                      <button
                        key={chapter.id}
                        onClick={() => {
                          onPageSelect(index);
                          setShowPageList(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded hover:bg-primary-50 transition-colors ${
                          index === currentPage
                            ? 'bg-primary-100 text-primary-700 font-medium'
                            : 'text-neutral-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium truncate">
                              {index + 1}. {chapter.title}
                            </div>
                            <div className="text-xs text-neutral-500 mt-0.5 truncate">
                              {chapter.wordCount} words
                            </div>
                          </div>
                          {index === currentPage && (
                            <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary-500 mt-1" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Next Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onNext}
          disabled={currentPage === totalPages - 1}
          className="text-xs"
        >
          Next
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {/* Current Chapter Title */}
      <div className="mt-2 text-center">
        <div className="text-sm font-medium text-neutral-700 truncate">
          {chapters[currentPage]?.title || `Chapter ${currentPage + 1}`}
        </div>
      </div>
    </div>
  );
};
