import React from 'react';
import { cn } from '@/lib/utils';
import { TabType } from '@/lib/types';

interface TabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const tabs: { id: TabType; label: string }[] = [
  { id: 'book-info', label: 'Book Info' },
  { id: 'outline', label: 'Outline' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'design-preview', label: 'Design Preview' },
  { id: 'export', label: 'Export' },
];

export const Tabs: React.FC<TabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="w-full border-b border-neutral-200">
      <div className="flex gap-0">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'flex-1 px-md py-4 text-body font-medium transition-all duration-normal relative',
                isActive
                  ? 'text-primary-500'
                  : 'text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50'
              )}
            >
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-primary-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
