import React from 'react';
import { X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
}

const SHORTCUTS = [
  { keys: ['Ctrl', 'V'], action: 'Paste screenshot directly from clipboard' },
  { keys: ['Ctrl', 'E'], action: 'Open export dialog' },
  { keys: ['Ctrl', 'Z'], action: 'Undo last change' },
  { keys: ['Ctrl', 'Shift', 'Z'], action: 'Redo change' },
  { keys: ['R'], action: 'Shuffle backdrop & studio styling' },
  { keys: ['G'], action: 'Toggle composition guides' },
  { keys: ['Alt', 'Drag'], action: 'Tilt 3D perspective directly on canvas' },
  { keys: ['Ctrl', 'Scroll'], action: 'Zoom preview in or out' },
  { keys: ['?'], action: 'Show keyboard shortcuts' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  open,
  onClose,
  isDark,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
          isDark
            ? 'border-white/10 bg-[#141418] text-zinc-100'
            : 'border-zinc-200 bg-white text-zinc-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight">
            Keyboard Shortcuts
          </h2>
          <button
            onClick={onClose}
            aria-label="Close shortcuts dialog"
            className={`rounded-lg p-1.5 transition-colors ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-zinc-100'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 divide-y divide-zinc-200 dark:divide-white/[0.07]">
          {SHORTCUTS.map((s) => (
            <div
              key={s.action}
              className="flex items-center justify-between gap-4 py-2.5 text-[13px]"
            >
              <span className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>
                {s.action}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                      isDark
                        ? 'border-white/15 bg-white/[0.06] text-zinc-200'
                        : 'border-zinc-300 bg-zinc-100 text-zinc-700'
                    }`}
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
