import React from 'react';
import { Search, Undo2, Sun, Moon, BarChart2, TreePine } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearch: (query: string) => void;
  canUndo: boolean;
  onUndo: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenStats: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearch,
  canUndo,
  onUndo,
  theme,
  onToggleTheme,
  onOpenStats,
}) => {
  return (
    <header className="flex-none h-12 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 gap-3 shadow-sm z-20">
      <div className="flex items-center gap-2 shrink-0">
        <TreePine className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <span className="font-semibold text-sm text-gray-900 dark:text-white tracking-tight">
          Family Tree
        </span>
      </div>

      <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 shrink-0" />

      <div className="relative w-56">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by name…"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          className="pl-8 pr-3 py-1.5 w-full text-sm border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500 transition-shadow"
        />
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-0.5">
        {canUndo && (
          <button
            onClick={onUndo}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
            title="Undo last action"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
        )}
        <button
          onClick={onOpenStats}
          className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md transition-colors"
          title="Family insights"
        >
          <BarChart2 className="w-4 h-4" />
        </button>
        <button
          onClick={onToggleTheme}
          className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md transition-colors"
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
