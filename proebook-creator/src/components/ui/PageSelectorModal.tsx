import React, { useState } from 'react';
import { Button } from './Button';
import { X, Check } from 'lucide-react';
import { Chapter } from '@/lib/types';

interface PageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedPages: number[]) => void;
  chapters: Chapter[];
  totalPages: number;
  currentPage: number;
}

export const PageSelectorModal: React.FC<PageSelectorModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  chapters,
  totalPages,
  currentPage,
}) => {
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set([currentPage]));
  const [selectionMode, setSelectionMode] = useState<'individual' | 'range'>('individual');
  const [rangeStart, setRangeStart] = useState<string>('');
  const [rangeEnd, setRangeEnd] = useState<string>('');

  if (!isOpen) return null;

  const togglePage = (pageIndex: number) => {
    const newSelected = new Set(selectedPages);
    if (newSelected.has(pageIndex)) {
      newSelected.delete(pageIndex);
    } else {
      newSelected.add(pageIndex);
    }
    setSelectedPages(newSelected);
  };

  const selectAll = () => {
    const allPages = new Set<number>();
    for (let i = 0; i < totalPages; i++) {
      allPages.add(i);
    }
    setSelectedPages(allPages);
  };

  const deselectAll = () => {
    setSelectedPages(new Set());
  };

  const applyRange = () => {
    const start = parseInt(rangeStart);
    const end = parseInt(rangeEnd);
    
    if (isNaN(start) || isNaN(end) || start < 1 || end > totalPages || start > end) {
      alert(`Please enter valid page numbers between 1 and ${totalPages}`);
      return;
    }

    const newSelected = new Set(selectedPages);
    for (let i = start - 1; i < end; i++) {
      newSelected.add(i);
    }
    setSelectedPages(newSelected);
  };

  const handleConfirm = () => {
    if (selectedPages.size === 0) {
      alert('Please select at least one page');
      return;
    }
    onConfirm(Array.from(selectedPages).sort((a, b) => a - b));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900">
            Select Pages to Apply Design
          </h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Selection Mode Toggle */}
          <div className="flex gap-2 mb-4">
            <Button
              variant={selectionMode === 'individual' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectionMode('individual')}
            >
              Individual Selection
            </Button>
            <Button
              variant={selectionMode === 'range' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectionMode('range')}
            >
              Range Selection
            </Button>
          </div>

          {selectionMode === 'individual' ? (
            <>
              {/* Quick Actions */}
              <div className="flex gap-2 mb-4">
                <Button variant="outline" size="sm" onClick={selectAll}>
                  Select All
                </Button>
                <Button variant="outline" size="sm" onClick={deselectAll}>
                  Deselect All
                </Button>
                <div className="flex-1" />
                <div className="text-sm text-neutral-600 flex items-center">
                  {selectedPages.size} of {totalPages} selected
                </div>
              </div>

              {/* Page List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {chapters.map((chapter, index) => (
                  <button
                    key={chapter.id}
                    onClick={() => togglePage(index)}
                    className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                      selectedPages.has(index)
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            selectedPages.has(index)
                              ? 'border-primary-500 bg-primary-500'
                              : 'border-neutral-300'
                          }`}>
                            {selectedPages.has(index) && (
                              <Check className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div className="font-medium text-neutral-900">
                            Page {index + 1}
                            {index === currentPage && (
                              <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                Current
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-sm text-neutral-600 mt-1 ml-7 truncate">
                          {chapter.title}
                        </div>
                        <div className="text-xs text-neutral-500 mt-0.5 ml-7">
                          {chapter.wordCount} words
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              {/* Range Selection */}
              <div className="space-y-4">
                <div className="bg-neutral-50 p-4 rounded-lg">
                  <p className="text-sm text-neutral-600 mb-3">
                    Select a range of pages to apply the design. For example, pages 3 to 7.
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="text-xs text-neutral-600 block mb-1">
                        From Page
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={totalPages}
                        value={rangeStart}
                        onChange={(e) => setRangeStart(e.target.value)}
                        placeholder="1"
                        className="w-full px-3 py-2 border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div className="pt-6 text-neutral-400">to</div>
                    <div className="flex-1">
                      <label className="text-xs text-neutral-600 block mb-1">
                        To Page
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={totalPages}
                        value={rangeEnd}
                        onChange={(e) => setRangeEnd(e.target.value)}
                        placeholder={totalPages.toString()}
                        className="w-full px-3 py-2 border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div className="pt-6">
                      <Button onClick={applyRange}>
                        Add Range
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Currently Selected Summary */}
                {selectedPages.size > 0 && (
                  <div className="bg-primary-50 p-4 rounded-lg">
                    <div className="font-medium text-neutral-900 mb-2">
                      Currently Selected: {selectedPages.size} pages
                    </div>
                    <div className="text-sm text-neutral-600">
                      Pages: {Array.from(selectedPages)
                        .sort((a, b) => a - b)
                        .map(p => p + 1)
                        .join(', ')}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={deselectAll}
                      className="mt-3"
                    >
                      Clear Selection
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-neutral-200 bg-neutral-50">
          <div className="text-sm text-neutral-600">
            {selectedPages.size} page{selectedPages.size !== 1 ? 's' : ''} selected
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={selectedPages.size === 0}>
              Apply to {selectedPages.size} Page{selectedPages.size !== 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
