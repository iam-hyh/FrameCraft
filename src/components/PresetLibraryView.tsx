import React, { useMemo, useState } from 'react';
import { BookmarkPlus, Play, Search, Trash2 } from 'lucide-react';
import { getGradientById, getWallpaperById } from '../data/presets';
import type { MockupState, StudioPreset } from '../types/mockup';

interface PresetLibraryViewProps {
  presets: StudioPreset[];
  customPresets: StudioPreset[];
  currentState: MockupState;
  onApplyPreset: (preset: StudioPreset) => void;
  onSaveCustomPreset: (name: string, description: string) => void;
  onDeleteCustomPreset: (id: string) => void;
  isDark: boolean;
}

const CATEGORIES = ['All', 'SaaS', 'Mobile', 'Social', 'Editorial', 'Video', 'Saved'] as const;

export const PresetLibraryView: React.FC<PresetLibraryViewProps> = ({
  presets,
  customPresets,
  currentState,
  onApplyPreset,
  onSaveCustomPreset,
  onDeleteCustomPreset,
  isDark,
}) => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [showSaveForm, setShowSaveForm] = useState(false);

  const allPresets = useMemo(() => [...customPresets, ...presets], [customPresets, presets]);

  const filtered = useMemo(() => {
    return allPresets.filter((p) => {
      const catOk =
        category === 'All' ||
        p.category === category ||
        (category === 'Video' &&
          p.patch.motionPreset !== undefined &&
          p.patch.motionPreset !== 'none');
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [allPresets, category, search]);

  const getPreviewStyle = (patch: Partial<MockupState>): React.CSSProperties => {
    const bgType = patch.backgroundType ?? currentState.backgroundType;
    if (bgType === 'transparent') {
      return {};
    }
    if (bgType === 'solid') {
      return { backgroundColor: patch.solidColor ?? '#18181b' };
    }
    if (bgType === 'gradient' || bgType === 'mesh') {
      return { background: getGradientById(patch.gradientId ?? 'midnight-indigo').css };
    }
    return { backgroundColor: '#111216' };
  };

  const getPreviewWallpaper = (patch: Partial<MockupState>): string | null => {
    const bgType = patch.backgroundType ?? currentState.backgroundType;
    if (bgType === 'wallpaper') {
      return getWallpaperById(patch.wallpaperId ?? 'aurora-slate').src;
    }
    return null;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onSaveCustomPreset(trimmed, `${currentState.device} · ${currentState.aspectRatioId}`);
    setNewName('');
    setShowSaveForm(false);
    setCategory('Saved');
  };

  return (
    <div
      className={`studio-scroll flex-1 overflow-y-auto px-6 py-8 md:px-10 ${
        isDark ? 'bg-[#09090b] text-zinc-100' : 'bg-[#f4f5f7] text-zinc-900'
      }`}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Heading Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Studio Presets
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              One-click compositions tuned for product launches, social posts, and case studies.
            </p>
          </div>
          <button
            onClick={() => setShowSaveForm((s) => !s)}
            className={`flex h-9 items-center gap-2 self-start rounded-lg px-4 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors sm:self-auto ${
              isDark
                ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                : 'bg-zinc-900 text-white hover:bg-zinc-800'
            }`}
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>Save current style</span>
          </button>
        </div>

        {/* Save Form */}
        {showSaveForm && (
          <form
            onSubmit={handleSave}
            className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
              isDark
                ? 'border-white/10 bg-[#121216]'
                : 'border-zinc-200 bg-white'
            }`}
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Preset name (e.g. Q4 Launch Hero)"
              autoFocus
              className={`flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-indigo-400 ${
                isDark
                  ? 'border-white/10 bg-white/[0.04] text-white'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-900'
              }`}
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={!newName.trim()}
                className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-40"
              >
                Save Preset
              </button>
              <button
                type="button"
                onClick={() => setShowSaveForm(false)}
                className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div
            className={`flex items-center gap-1 overflow-x-auto rounded-lg p-1 ${
              isDark ? 'bg-white/[0.05]' : 'bg-zinc-200/70'
            }`}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? isDark
                      ? 'bg-zinc-800 text-white shadow-sm'
                      : 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {cat}
                {cat === 'Saved' && customPresets.length > 0
                  ? ` (${customPresets.length})`
                  : ''}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search presets…"
              className={`w-full rounded-lg border py-1.5 pl-8 pr-3 text-[13px] outline-none focus:border-indigo-400 ${
                isDark
                  ? 'border-white/10 bg-[#121216] text-zinc-100 placeholder:text-zinc-500'
                  : 'border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400'
              }`}
            />
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div
            className={`rounded-2xl border py-16 text-center ${
              isDark
                ? 'border-white/[0.08] bg-[#111114]'
                : 'border-zinc-200 bg-white'
            }`}
          >
            <p className="text-sm font-medium">
              {category === 'Saved'
                ? 'No saved presets yet.'
                : 'No presets match your search.'}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {category === 'Saved'
                ? 'Customize any mockup style and click "Save current style" to reuse it anytime.'
                : 'Try clearing your filter or search term.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((preset) => {
              const wpSrc = getPreviewWallpaper(preset.patch);
              const isTrans = preset.patch.backgroundType === 'transparent';
              const isPhone =
                preset.patch.device === 'iphone-16' ||
                preset.patch.device === 'pixel-9';
              const rx = preset.patch.rotateX ?? 0;
              const ry = preset.patch.rotateY ?? 0;
              const rz = preset.patch.rotateZ ?? 0;
              const isVideo =
                preset.category === 'Video' ||
                (preset.patch.motionPreset !== undefined &&
                  preset.patch.motionPreset !== 'none');

              return (
                <div
                  key={preset.id}
                  onClick={() => onApplyPreset(preset)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onApplyPreset(preset);
                    }
                  }}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-all duration-150 hover:-translate-y-0.5 ${
                    isDark
                      ? 'border-white/[0.08] bg-[#121216] hover:border-white/25'
                      : 'border-zinc-200 bg-white hover:border-zinc-400'
                  }`}
                >
                  {/* Visual Preview Thumbnail */}
                  <div
                    className={`relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden p-5 ${
                      isTrans ? 'checkerboard-bg' : ''
                    }`}
                    style={getPreviewStyle(preset.patch)}
                  >
                    {wpSrc && (
                      <img
                        src={wpSrc}
                        alt={preset.name}
                        referrerPolicy="no-referrer"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}

                    {/* Mini Representation */}
                    <div
                      className="relative z-10 flex items-center justify-center"
                      style={{
                        perspective: '600px',
                        width: '100%',
                        height: '100%',
                      }}
                    >
                      <div
                        className={`overflow-hidden shadow-2xl ring-1 ring-white/20 ${
                          isPhone
                            ? 'h-[82%] aspect-[9/19.5] rounded-[12px] border-[3px] border-zinc-800 bg-zinc-950'
                            : 'w-[76%] aspect-[16/10] rounded-lg bg-zinc-950'
                        }`}
                        style={{
                          transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
                        }}
                      >
                        <img
                          src={
                            isPhone
                              ? currentState.secondaryImage || currentState.primaryImage
                              : currentState.primaryImage
                          }
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    {isVideo && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-transform group-hover:scale-110"
                      >
                        <Play className="h-3 w-3 translate-x-[1px] fill-current" />
                      </div>
                    )}

                    {preset.isCustom && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomPreset(preset.id);
                        }}
                        title="Delete preset"
                        aria-label={`Delete ${preset.name}`}
                        className="absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-lg bg-black/60 text-white opacity-0 transition-opacity hover:bg-red-500 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Metadata — clean unboxed text */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="font-display text-sm font-semibold">
                        {preset.name}
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {preset.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-zinc-400">
                      <span>{preset.category}</span>
                      {isVideo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{preset.patch.motionDuration ?? 5}s loop</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>
                        {preset.patch.canvasWidth ?? 1600}×
                        {preset.patch.canvasHeight ?? 1200}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
