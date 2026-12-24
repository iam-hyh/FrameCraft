import React from 'react';
import { Download, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  activeView: 'studio' | 'presets';
  onViewChange: (view: 'studio' | 'presets') => void;
  onOpenShortcuts: () => void;
  onReset: () => void;
  onOpenExport: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onViewChange,
  onOpenShortcuts,
  onReset,
  onOpenExport,
  isDark,
  onToggleTheme,
}) => {
  return (
    <header
      className={`flex h-[54px] shrink-0 items-center justify-between gap-8 border-b px-5 transition-colors ${
        isDark
          ? 'border-white/[0.08] bg-[#101013] text-zinc-100'
          : 'border-zinc-200 bg-white text-zinc-900'
      }`}
    >
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#studio"
        onClick={(e) => {
          e.preventDefault();
          onViewChange('studio');
        }}
        className="font-display text-[17px] font-bold tracking-tight whitespace-nowrap shrink-0"
      >
        Framecraft
      </a>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav className="hidden items-center gap-6 text-[13px] font-medium md:flex">
        <button
          onClick={() => onViewChange('studio')}
          className={`whitespace-nowrap shrink-0 transition-colors ${
            activeView === 'studio'
              ? isDark
                ? 'text-white underline underline-offset-8 decoration-2 decoration-indigo-400'
                : 'text-zinc-950 underline underline-offset-8 decoration-2 decoration-zinc-900'
              : isDark
              ? 'text-zinc-400 hover:text-zinc-100'
              : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          Studio
        </button>
        <button
          onClick={() => onViewChange('presets')}
          className={`whitespace-nowrap shrink-0 transition-colors ${
            activeView === 'presets'
              ? isDark
                ? 'text-white underline underline-offset-8 decoration-2 decoration-indigo-400'
                : 'text-zinc-950 underline underline-offset-8 decoration-2 decoration-zinc-900'
              : isDark
              ? 'text-zinc-400 hover:text-zinc-100'
              : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          Presets
        </button>
        <button
          onClick={onReset}
          className={`whitespace-nowrap shrink-0 transition-colors ${
            isDark
              ? 'text-zinc-400 hover:text-zinc-100'
              : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          Reset
        </button>
        <button
          onClick={onOpenShortcuts}
          className={`whitespace-nowrap shrink-0 transition-colors ${
            isDark
              ? 'text-zinc-400 hover:text-zinc-100'
              : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          Shortcuts
        </button>
      </nav>

      {/* Zone 3: Theme toggle + primary Export CTA */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onToggleTheme}
          title={isDark ? 'Switch to light studio' : 'Switch to dark studio'}
          aria-label="Toggle theme"
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            isDark
              ? 'text-zinc-400 hover:bg-white/10 hover:text-white'
              : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          onClick={onOpenExport}
          className={`flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
            isDark
              ? 'bg-white text-zinc-950 hover:bg-zinc-200'
              : 'bg-zinc-900 text-white hover:bg-zinc-800'
          }`}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
