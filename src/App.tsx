import { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasStage } from './components/CanvasStage';
import { ExportModal } from './components/ExportModal';
import { Header } from './components/Header';
import { InspectorPanel } from './components/InspectorPanel';
import { PresetLibraryView } from './components/PresetLibraryView';
import { ShortcutsModal } from './components/ShortcutsModal';
import {
  CURATED_PRESETS,
  DEFAULT_MOCKUP_STATE,
  GRADIENT_PRESETS,
  STUDIO_WALLPAPERS,
  TILT_ANGLE_PRESETS,
} from './data/presets';
import type {
  DragToolMode,
  ExportSettings,
  ExtractedPalette,
  InspectorTab,
  MockupState,
  StudioPreset,
} from './types/mockup';
import { extractPaletteFromImage } from './utils/colorExtractor';
import {
  copyMockupToClipboard,
  exportMockupBlob,
  recordMotionWebm,
  triggerDownload,
} from './utils/exportRenderer';
import { getSampleScreenUrl } from './utils/sampleScreens';

const CUSTOM_PRESETS_KEY = 'framecraft_custom_presets_v1';
const THEME_KEY = 'framecraft_theme_v1';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [activeView, setActiveView] = useState<'studio' | 'presets'>('studio');
  const [activeTab, setActiveTab] = useState<InspectorTab>('mockup');
  const [dragMode, setDragMode] = useState<DragToolMode>('position');
  const [showGuides, setShowGuides] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [palette, setPalette] = useState<ExtractedPalette | null>(null);

  const [customPresets, setCustomPresets] = useState<StudioPreset[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
      return raw ? (JSON.parse(raw) as StudioPreset[]) : [];
    } catch {
      return [];
    }
  });

  const [state, setState] = useState<MockupState>(() => ({
    ...DEFAULT_MOCKUP_STATE,
    primaryImage: getSampleScreenUrl('analytics-dark'),
    primaryImageName: 'northstar-analytics.png',
    secondaryImage: getSampleScreenUrl('mobile-finance'),
    secondaryImageName: 'meridian-mobile.png',
  }));

  const [history, setHistory] = useState<MockupState[]>([]);
  const [future, setFuture] = useState<MockupState[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage failure
    }
  }, [isDark]);

  // Persist custom presets
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      // ignore storage failure
    }
  }, [customPresets]);

  // Extract palette automatically whenever primary image changes
  useEffect(() => {
    let cancelled = false;
    if (!state.primaryImage) return;
    extractPaletteFromImage(state.primaryImage).then((res) => {
      if (!cancelled) setPalette(res);
    });
    return () => {
      cancelled = true;
    };
  }, [state.primaryImage]);

  const updateState = useCallback(
    (patch: Partial<MockupState>, recordHistory = true) => {
      if (recordHistory) {
        setHistory((prev) => [...prev.slice(-24), stateRef.current]);
        setFuture([]);
      }
      setState((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setFuture((f) => [stateRef.current, ...f.slice(0, 24)]);
      setState(last);
      return prev.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const [next, ...rest] = prev;
      setHistory((h) => [...h.slice(-24), stateRef.current]);
      setState(next);
      return rest;
    });
  }, []);

  const handleUploadImage = useCallback(
    async (file: File, slot: 'primary' | 'secondary' | 'background') => {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        if (slot === 'primary') {
          updateState({
            primaryImage: dataUrl,
            primaryImageName: file.name,
          });
          showToast(`Loaded ${file.name}`);
        } else if (slot === 'secondary') {
          updateState({
            secondaryImage: dataUrl,
            secondaryImageName: file.name,
          });
          showToast(`Updated secondary screen`);
        } else {
          updateState({
            customBackground: dataUrl,
            backgroundType: 'custom',
          });
          showToast('Custom backdrop applied');
        }
      } catch {
        showToast('Could not load that image file');
      }
    },
    [updateState, showToast]
  );

  const handleRandomize = useCallback(() => {
    const useWallpaper = Math.random() > 0.45;
    const tilt =
      TILT_ANGLE_PRESETS[Math.floor(Math.random() * TILT_ANGLE_PRESETS.length)];
    if (useWallpaper) {
      const wp =
        STUDIO_WALLPAPERS[Math.floor(Math.random() * STUDIO_WALLPAPERS.length)];
      updateState({
        backgroundType: 'wallpaper',
        wallpaperId: wp.id,
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
        rotateZ: tilt.rotateZ,
        shadowPreset: 'studio',
      });
    } else {
      const g =
        GRADIENT_PRESETS[Math.floor(Math.random() * GRADIENT_PRESETS.length)];
      updateState({
        backgroundType: g.type === 'mesh' ? 'mesh' : 'gradient',
        gradientId: g.id,
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
        rotateZ: tilt.rotateZ,
        shadowPreset: 'float',
      });
    }
    showToast('Shuffled studio style');
  }, [updateState, showToast]);

  const handleReset = useCallback(() => {
    updateState({
      ...DEFAULT_MOCKUP_STATE,
      primaryImage: stateRef.current.primaryImage,
      primaryImageName: stateRef.current.primaryImageName,
      secondaryImage: stateRef.current.secondaryImage,
      secondaryImageName: stateRef.current.secondaryImageName,
    });
    showToast('Reset styling to defaults');
  }, [updateState, showToast]);

  const handleCopyPng = useCallback(
    async (transparent = false) => {
      try {
        const nextState = transparent
          ? { ...stateRef.current, backgroundType: 'transparent' as const }
          : stateRef.current;
        const ok = await copyMockupToClipboard(nextState, palette?.vibrant);
        if (ok) showToast('Copied high-res PNG to clipboard');
        else showToast('Clipboard image copy unavailable in this browser');
      } catch {
        showToast('Could not copy image to clipboard');
      }
    },
    [palette?.vibrant, showToast]
  );

  const handleExport = useCallback(
    async (settings: ExportSettings) => {
      try {
        const blob = await exportMockupBlob(
          stateRef.current,
          settings,
          palette?.vibrant
        );
        triggerDownload(blob, `${settings.filename}.${settings.format}`);
        showToast(`Downloaded ${settings.filename}.${settings.format}`);
      } catch {
        showToast('Export failed — try lowering resolution scale');
      }
    },
    [palette?.vibrant, showToast]
  );

  const handleRecordVideo = useCallback(async () => {
    setRecordingProgress(0);
    try {
      const blob = await recordMotionWebm(stateRef.current, {
        fps: 30,
        glowColor: palette?.vibrant,
        onProgress: (pct) => setRecordingProgress(pct),
      });
      triggerDownload(blob, 'framecraft-motion.webm');
      showToast('Exported animated WebM video');
    } catch {
      showToast('Video recording is not supported in this browser');
    } finally {
      window.setTimeout(() => setRecordingProgress(null), 400);
    }
  }, [palette?.vibrant, showToast]);

  const handleApplyPreset = useCallback(
    (preset: StudioPreset) => {
      updateState(preset.patch);
      setActiveView('studio');
      if (
        preset.category === 'Video' ||
        (preset.patch.motionPreset && preset.patch.motionPreset !== 'none')
      ) {
        setActiveTab('motion');
      }
      showToast(`Applied "${preset.name}"`);
    },
    [updateState, showToast]
  );

  const handleSaveCustomPreset = useCallback(
    (name: string, description: string) => {
      const s = stateRef.current;
      const patch: Partial<MockupState> = {
        layout: s.layout,
        device: s.device,
        finish: s.finish,
        scale: s.scale,
        padding: s.padding,
        cornerRadius: s.cornerRadius,
        outerRingWidth: s.outerRingWidth,
        outerRingOpacity: s.outerRingOpacity,
        outerRingColor: s.outerRingColor,
        rotateX: s.rotateX,
        rotateY: s.rotateY,
        rotateZ: s.rotateZ,
        aspectRatioId: s.aspectRatioId,
        canvasWidth: s.canvasWidth,
        canvasHeight: s.canvasHeight,
        backgroundType: s.backgroundType,
        wallpaperId: s.wallpaperId,
        gradientId: s.gradientId,
        solidColor: s.solidColor,
        backgroundBlur: s.backgroundBlur,
        backgroundDim: s.backgroundDim,
        noise: s.noise,
        vignette: s.vignette,
        spotlight: s.spotlight,
        pattern: s.pattern,
        patternOpacity: s.patternOpacity,
        shadowPreset: s.shadowPreset,
        shadowIntensity: s.shadowIntensity,
        shadowAngle: s.shadowAngle,
        shadowSpread: s.shadowSpread,
        useColoredGlow: s.useColoredGlow,
        glare: s.glare,
        textEnabled: s.textEnabled,
        textPosition: s.textPosition,
        textAlign: s.textAlign,
        textColor: s.textColor,
        textSize: s.textSize,
        motionPreset: s.motionPreset,
        motionDuration: s.motionDuration,
        motionIntensity: s.motionIntensity,
        motionPlaying: s.motionPreset !== 'none',
      };
      const newPreset: StudioPreset = {
        id: `custom-${Date.now()}`,
        name,
        category: 'Saved',
        description,
        isCustom: true,
        patch,
      };
      setCustomPresets((prev) => [newPreset, ...prev]);
      showToast(`Saved preset "${name}"`);
    },
    [showToast]
  );

  const handleDeleteCustomPreset = useCallback(
    (id: string) => {
      setCustomPresets((prev) => prev.filter((p) => p.id !== id));
      showToast('Removed saved preset');
    },
    [showToast]
  );

  // Global clipboard paste support (Ctrl/Cmd+V image directly into mockup!)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleUploadImage(file, 'primary');
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleUploadImage]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === 'z') {
        if (inInput) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (mod && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setExportOpen(true);
      } else if (!inInput && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleRandomize();
      } else if (!inInput && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setShowGuides((g) => !g);
      } else if (!inInput && e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((s) => !s);
      } else if (e.key === 'Escape') {
        setExportOpen(false);
        setShortcutsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, handleRandomize]);

  return (
    <div
      className={`flex h-screen w-screen flex-col overflow-hidden ${
        isDark ? 'bg-[#09090b] text-zinc-100' : 'bg-[#f4f5f7] text-zinc-900'
      }`}
    >
      <Header
        activeView={activeView}
        onViewChange={setActiveView}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onReset={handleReset}
        onOpenExport={() => setExportOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      {activeView === 'presets' ? (
        <PresetLibraryView
          presets={CURATED_PRESETS}
          customPresets={customPresets}
          currentState={state}
          onApplyPreset={handleApplyPreset}
          onSaveCustomPreset={handleSaveCustomPreset}
          onDeleteCustomPreset={handleDeleteCustomPreset}
          isDark={isDark}
        />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
          <CanvasStage
            state={state}
            palette={palette}
            dragMode={dragMode}
            onDragModeChange={setDragMode}
            showGuides={showGuides}
            onToggleGuides={() => setShowGuides((g) => !g)}
            canUndo={history.length > 0}
            canRedo={future.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onRandomize={handleRandomize}
            onCopyPng={() => handleCopyPng(false)}
            onUpdateState={updateState}
            onDropImage={(file) => void handleUploadImage(file, 'primary')}
            isDark={isDark}
          />
          <InspectorPanel
            state={state}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            palette={palette}
            onUpdateState={updateState}
            onUploadImage={(file, slot) => void handleUploadImage(file, slot)}
            onRecordVideo={handleRecordVideo}
            recordingProgress={recordingProgress}
            isDark={isDark}
          />
        </main>
      )}

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        state={state}
        onExport={handleExport}
        onCopy={handleCopyPng}
        isDark={isDark}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        isDark={isDark}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-lg border px-3.5 py-2 text-xs font-medium shadow-xl backdrop-blur-md transition-all ${
            isDark
              ? 'border-white/15 bg-zinc-900/95 text-white'
              : 'border-zinc-200 bg-zinc-900 text-white'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
