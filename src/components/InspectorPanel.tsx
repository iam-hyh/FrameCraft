import React, { useRef, useState } from 'react';
import {
  Film,
  ImagePlus,
  Layers,
  LayoutTemplate,
  Palette,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  ASPECT_RATIOS,
  CURATED_PRESETS,
  DEVICE_FINISHES,
  DEVICE_OPTIONS,
  GRADIENT_PRESETS,
  MOTION_PRESETS,
  SHADOW_PRESETS,
  SOLID_COLORS,
  STUDIO_WALLPAPERS,
  TILT_ANGLE_PRESETS,
} from '../data/presets';
import type {
  BackgroundPattern,
  ExtractedPalette,
  InspectorTab,
  LayoutMode,
  MockupState,
  WatermarkPosition,
} from '../types/mockup';
import { getSampleScreenUrl, SAMPLE_SCREENS } from '../utils/sampleScreens';

interface InspectorPanelProps {
  state: MockupState;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  palette: ExtractedPalette | null;
  onUpdateState: (patch: Partial<MockupState>, recordHistory?: boolean) => void;
  onUploadImage: (file: File, slot: 'primary' | 'secondary' | 'background') => void;
  onRecordVideo: () => Promise<void>;
  recordingProgress: number | null;
  isDark: boolean;
}

const TABS: Array<{ id: InspectorTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'mockup', label: 'Mockup', icon: LayoutTemplate },
  { id: 'background', label: 'Style', icon: Palette },
  { id: 'frame', label: 'Canvas', icon: SlidersHorizontal },
  { id: 'effects', label: 'Effects', icon: Layers },
  { id: 'motion', label: 'Motion', icon: Film },
];

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display?: string;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-[12px]">
      <span className="font-medium text-zinc-600 dark:text-zinc-400">{label}</span>
      <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
        {display ?? value}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="studio-slider"
    />
  </div>
);

interface SectionHeadingProps {
  title: string;
  action?: React.ReactNode;
}

const SectionHeading: React.FC<SectionHeadingProps> = ({ title, action }) => (
  <div className="flex items-center justify-between">
    <h3 className="font-display text-[12px] font-semibold text-zinc-900 dark:text-zinc-100">
      {title}
    </h3>
    {action}
  </div>
);

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  state,
  activeTab,
  onTabChange,
  palette,
  onUpdateState,
  onUploadImage,
  onRecordVideo,
  recordingProgress,
  isDark,
}) => {
  const primaryInputRef = useRef<HTMLInputElement>(null);
  const secondaryInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const tiltPadRef = useRef<HTMLDivElement>(null);
  const [draggingPad, setDraggingPad] = useState(false);

  const handlePadPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const pad = tiltPadRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    onUpdateState(
      {
        rotateY: Math.round(nx * 26),
        rotateX: Math.round(-ny * 26),
      },
      false
    );
  };

  const supportsFinish =
    state.device === 'iphone-16' ||
    state.device === 'pixel-9' ||
    state.device === 'ipad-pro' ||
    state.device === 'macbook-pro';

  const supportsBrowserBar =
    state.device === 'safari-dark' ||
    state.device === 'safari-light' ||
    state.device === 'chrome-dark' ||
    state.device === 'chrome-light' ||
    state.device === 'arc-minimal';

  const isMultiLayout = state.layout !== 'single';

  const btnInactive = isDark
    ? 'border-white/[0.07] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] hover:text-white'
    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950';

  const btnActive = isDark
    ? 'border-white/90 bg-white text-zinc-950'
    : 'border-zinc-900 bg-zinc-900 text-white';

  const divider = isDark ? 'border-white/[0.07]' : 'border-zinc-200';

  const applyMagicMatch = () => {
    if (!palette) return;
    onUpdateState({
      backgroundType: 'solid',
      solidColor: palette.dark,
      useColoredGlow: true,
      shadowPreset: 'float',
    });
  };

  return (
    <aside
      className={`flex h-full w-full shrink-0 flex-col border-l lg:w-[340px] ${
        isDark
          ? 'border-white/[0.08] bg-[#111114] text-zinc-100'
          : 'border-zinc-200 bg-white text-zinc-900'
      }`}
    >
      {/* Hidden File Inputs */}
      <input
        ref={primaryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadImage(f, 'primary');
          e.target.value = '';
        }}
      />
      <input
        ref={secondaryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadImage(f, 'secondary');
          e.target.value = '';
        }}
      />
      <input
        ref={bgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadImage(f, 'background');
          e.target.value = '';
        }}
      />

      {/* Tab Navigation Bar */}
      <div className={`grid shrink-0 grid-cols-5 border-b px-2 pt-2 ${divider}`}>
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`relative flex flex-col items-center gap-1 pb-2.5 pt-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? isDark
                    ? 'text-white'
                    : 'text-zinc-950'
                  : isDark
                  ? 'text-zinc-500 hover:text-zinc-300'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {active && (
                <span
                  className={`absolute bottom-0 left-2 right-2 h-[2px] rounded-full ${
                    isDark ? 'bg-white' : 'bg-zinc-900'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="studio-scroll flex-1 overflow-y-auto px-4 py-4">
        {/* ================= MOCKUP TAB ================= */}
        {activeTab === 'mockup' && (
          <div className="space-y-6">
            {/* Screenshot Upload */}
            <div className="space-y-2.5">
              <SectionHeading
                title="Screenshot"
                action={
                  <span className="text-[11px] text-zinc-500">Drop or Ctrl+V</span>
                }
              />
              <button
                onClick={() => primaryInputRef.current?.click()}
                className={`group flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors ${
                  isDark
                    ? 'border-white/[0.09] bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                    : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 hover:bg-zinc-100'
                }`}
              >
                <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-900 ring-1 ring-black/15">
                  {state.primaryImage && (
                    <img
                      src={state.primaryImage}
                      alt="Primary preview"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] font-semibold">
                    {state.primaryImageName}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                    <Upload className="h-3 w-3" />
                    <span>Replace image</span>
                  </div>
                </div>
              </button>

              {isMultiLayout && (
                <button
                  onClick={() => secondaryInputRef.current?.click()}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors ${
                    isDark
                      ? 'border-white/[0.09] bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                      : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 hover:bg-zinc-100'
                  }`}
                >
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-900 ring-1 ring-black/15">
                    {state.secondaryImage && (
                      <img
                        src={state.secondaryImage}
                        alt="Secondary preview"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-semibold">
                      {state.secondaryImageName}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                      <Upload className="h-3 w-3" />
                      <span>Secondary screen</span>
                    </div>
                  </div>
                </button>
              )}

              {/* Quick Sample Switcher */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {SAMPLE_SCREENS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      const url = getSampleScreenUrl(s.id);
                      if (isMultiLayout && s.kind === 'mobile') {
                        onUpdateState({
                          secondaryImage: url,
                          secondaryImageName: `${s.id}.png`,
                        });
                      } else {
                        onUpdateState({
                          primaryImage: url,
                          primaryImageName: `${s.id}.png`,
                        });
                      }
                    }}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${btnInactive}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Fit Mode */}
              <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-white/[0.05]">
                {(['cover', 'contain'] as const).map((fit) => (
                  <button
                    key={fit}
                    onClick={() => onUpdateState({ imageFit: fit })}
                    className={`flex-1 rounded-md py-1 text-[11px] font-medium capitalize transition-colors ${
                      state.imageFit === fit
                        ? isDark
                          ? 'bg-zinc-800 text-white shadow-sm'
                          : 'bg-white text-zinc-950 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {fit === 'cover' ? 'Fill frame' : 'Fit inside'}
                  </button>
                ))}
              </div>
            </div>

            <div className={`border-t ${divider}`} />

            {/* Composition Layout */}
            <div className="space-y-2.5">
              <SectionHeading title="Composition" />
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'single', label: 'Single' },
                    { id: 'desktop-mobile', label: 'Suite' },
                    { id: 'dual-phone', label: 'Dual' },
                    { id: 'stack', label: 'Stack' },
                  ] as Array<{ id: LayoutMode; label: string }>
                ).map((l) => (
                  <button
                    key={l.id}
                    onClick={() => onUpdateState({ layout: l.id })}
                    className={`rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
                      state.layout === l.id ? btnActive : btnInactive
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={`border-t ${divider}`} />

            {/* Device & Browser Frame */}
            <div className="space-y-2.5">
              <SectionHeading title="Device Frame" />
              <div className="grid grid-cols-3 gap-1.5">
                {DEVICE_OPTIONS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      if (d.id === 'glass') {
                        onUpdateState({
                          device: d.id,
                          outerRingWidth: Math.max(state.outerRingWidth, 10),
                          outerRingOpacity: Math.max(state.outerRingOpacity, 0.22),
                        });
                      } else {
                        onUpdateState({
                          device: d.id,
                          outerRingWidth: 0,
                        });
                      }
                    }}
                    className={`truncate rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      state.device === d.id ? btnActive : btnInactive
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {supportsFinish && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[12px] text-zinc-500 dark:text-zinc-400">
                    Finish
                  </span>
                  <div className="flex items-center gap-2">
                    {DEVICE_FINISHES.map((fin) => (
                      <button
                        key={fin.id}
                        title={fin.label}
                        aria-label={`${fin.label} finish`}
                        onClick={() => onUpdateState({ finish: fin.id })}
                        className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${
                          state.finish === fin.id
                            ? 'border-indigo-400 scale-110'
                            : 'border-white/20'
                        }`}
                        style={{ backgroundColor: fin.frameHex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {supportsBrowserBar && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Window controls
                    </span>
                    <button
                      onClick={() =>
                        onUpdateState({ showFrameControls: !state.showFrameControls })
                      }
                      className={`h-5 w-9 rounded-full transition-colors ${
                        state.showFrameControls
                          ? 'bg-indigo-500'
                          : isDark
                          ? 'bg-white/15'
                          : 'bg-zinc-300'
                      }`}
                      aria-label="Toggle window controls"
                    >
                      <span
                        className={`block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                          state.showFrameControls ? 'translate-x-[19px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </button>
                  </div>
                  {state.device !== 'arc-minimal' && (
                    <input
                      type="text"
                      value={state.browserUrl}
                      onChange={(e) => onUpdateState({ browserUrl: e.target.value }, false)}
                      placeholder="app.example.com"
                      className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-[11px] outline-none focus:border-indigo-400 ${
                        isDark
                          ? 'border-white/10 bg-white/[0.04] text-zinc-200 placeholder:text-zinc-600'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-800 placeholder:text-zinc-400'
                      }`}
                    />
                  )}
                </div>
              )}
            </div>

            <div className={`border-t ${divider}`} />

            {/* Geometry Sliders */}
            <div className="space-y-3.5">
              <SectionHeading title="Scale & Shape" />
              <SliderRow
                label="Scale"
                value={state.scale}
                min={0.45}
                max={1.25}
                step={0.01}
                display={`${Math.round(state.scale * 100)}%`}
                onChange={(v) => onUpdateState({ scale: v }, false)}
              />
              <SliderRow
                label="Corner Radius"
                value={state.cornerRadius}
                min={0}
                max={40}
                display={`${state.cornerRadius}px`}
                onChange={(v) => onUpdateState({ cornerRadius: v }, false)}
              />
            </div>

            <div className={`border-t ${divider}`} />

            {/* 3D Perspective Tilt Pad & Presets */}
            <div className="space-y-3">
              <SectionHeading
                title="3D Perspective"
                action={
                  <button
                    onClick={() => onUpdateState({ rotateX: 0, rotateY: 0, rotateZ: 0 })}
                    className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                }
              />

              <div className="grid grid-cols-6 gap-1">
                {TILT_ANGLE_PRESETS.map((p) => {
                  const isMatch =
                    state.rotateX === p.rotateX &&
                    state.rotateY === p.rotateY &&
                    state.rotateZ === p.rotateZ;
                  return (
                    <button
                      key={p.id}
                      onClick={() =>
                        onUpdateState({
                          rotateX: p.rotateX,
                          rotateY: p.rotateY,
                          rotateZ: p.rotateZ,
                        })
                      }
                      className={`rounded-md border py-1 text-[10px] font-semibold transition-colors ${
                        isMatch ? btnActive : btnInactive
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Interactive 2D Tilt Trackpad */}
              <div
                ref={tiltPadRef}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDraggingPad(true);
                  handlePadPointer(e);
                }}
                onPointerMove={(e) => {
                  if (draggingPad) handlePadPointer(e);
                }}
                onPointerUp={(e) => {
                  setDraggingPad(false);
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                }}
                className={`relative h-24 w-full cursor-crosshair overflow-hidden rounded-xl border ${
                  isDark
                    ? 'border-white/[0.08] bg-[#0b0b0e]'
                    : 'border-zinc-200 bg-zinc-50'
                }`}
              >
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-zinc-500/20" />
                <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-zinc-500/20" />
                <div
                  className={`pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-md ${
                    isDark
                      ? 'border-zinc-900 bg-white'
                      : 'border-white bg-zinc-900'
                  }`}
                  style={{
                    left: `${50 + (state.rotateY / 26) * 44}%`,
                    top: `${50 + (-state.rotateX / 26) * 42}%`,
                  }}
                />
                <span className="pointer-events-none absolute bottom-1.5 right-2 font-mono text-[10px] text-zinc-500">
                  X {state.rotateX}° · Y {state.rotateY}°
                </span>
              </div>

              <SliderRow
                label="Roll (Z)"
                value={state.rotateZ}
                min={-25}
                max={25}
                step={0.5}
                display={`${state.rotateZ}°`}
                onChange={(v) => onUpdateState({ rotateZ: v }, false)}
              />
            </div>
          </div>
        )}

        {/* ================= BACKGROUND / STYLE TAB ================= */}
        {activeTab === 'background' && (
          <div className="space-y-6">
            {/* Magic Match extracted from screenshot */}
            {palette && (
              <div className="space-y-2.5">
                <SectionHeading
                  title="Match Screenshot"
                  action={
                    <button
                      onClick={applyMagicMatch}
                      className="flex items-center gap-1 text-[11px] font-medium text-indigo-500 hover:text-indigo-400 dark:text-indigo-300"
                    >
                      <Sparkles className="h-3 w-3" />
                      Auto-style
                    </button>
                  }
                />
                <div className="grid grid-cols-5 gap-1.5">
                  {palette.swatches.map((hex, i) => (
                    <button
                      key={`${hex}-${i}`}
                      title={`Use ${hex}`}
                      onClick={() =>
                        onUpdateState({ backgroundType: 'solid', solidColor: hex })
                      }
                      className={`h-8 rounded-lg border transition-transform hover:scale-105 ${
                        state.backgroundType === 'solid' && state.solidColor === hex
                          ? 'border-indigo-400 ring-2 ring-indigo-500/40'
                          : 'border-white/15'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className={`border-t ${divider}`} />

            {/* Studio Wallpapers */}
            <div className="space-y-2.5">
              <SectionHeading
                title="Studio Wallpapers"
                action={
                  <button
                    onClick={() => bgInputRef.current?.click()}
                    className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  >
                    <ImagePlus className="h-3 w-3" />
                    Upload
                  </button>
                }
              />
              <div className="grid grid-cols-3 gap-2">
                {STUDIO_WALLPAPERS.map((wp) => {
                  const active =
                    state.backgroundType === 'wallpaper' &&
                    state.wallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      onClick={() =>
                        onUpdateState({
                          backgroundType: 'wallpaper',
                          wallpaperId: wp.id,
                        })
                      }
                      className={`group relative aspect-[16/10] overflow-hidden rounded-lg border transition-all ${
                        active
                          ? 'border-indigo-400 ring-2 ring-indigo-500/40'
                          : isDark
                          ? 'border-white/10 hover:border-white/30'
                          : 'border-zinc-200 hover:border-zinc-400'
                      }`}
                      title={wp.label}
                    >
                      <img
                        src={wp.src}
                        alt={wp.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </button>
                  );
                })}
              </div>

              {state.customBackground && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onUpdateState({ backgroundType: 'custom' })}
                    className={`flex-1 truncate rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${
                      state.backgroundType === 'custom' ? btnActive : btnInactive
                    }`}
                  >
                    Custom Image
                  </button>
                  <button
                    onClick={() =>
                      onUpdateState({
                        customBackground: null,
                        backgroundType: 'wallpaper',
                      })
                    }
                    className={`rounded-lg border p-1.5 ${btnInactive}`}
                    aria-label="Remove custom background"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className={`border-t ${divider}`} />

            {/* Gradients & Mesh */}
            <div className="space-y-2.5">
              <SectionHeading title="Gradients & Mesh" />
              <div className="grid grid-cols-4 gap-1.5">
                {GRADIENT_PRESETS.map((g) => {
                  const active =
                    (state.backgroundType === 'gradient' ||
                      state.backgroundType === 'mesh') &&
                    state.gradientId === g.id;
                  return (
                    <button
                      key={g.id}
                      title={g.label}
                      onClick={() =>
                        onUpdateState({
                          backgroundType: g.type === 'mesh' ? 'mesh' : 'gradient',
                          gradientId: g.id,
                        })
                      }
                      className={`h-9 rounded-lg border transition-transform hover:scale-105 ${
                        active
                          ? 'border-indigo-400 ring-2 ring-indigo-500/40'
                          : 'border-white/10'
                      }`}
                      style={{ background: g.css }}
                    />
                  );
                })}
              </div>
            </div>

            <div className={`border-t ${divider}`} />

            {/* Solid & Transparent */}
            <div className="space-y-2.5">
              <SectionHeading
                title="Solid & Cutout"
                action={
                  <button
                    onClick={() =>
                      onUpdateState({
                        backgroundType:
                          state.backgroundType === 'transparent'
                            ? 'wallpaper'
                            : 'transparent',
                      })
                    }
                    className={`text-[11px] font-medium ${
                      state.backgroundType === 'transparent'
                        ? 'text-indigo-500 dark:text-indigo-300'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {state.backgroundType === 'transparent'
                      ? 'Transparent On'
                      : 'Transparent PNG'}
                  </button>
                }
              />
              <div className="grid grid-cols-7 gap-1.5">
                {SOLID_COLORS.map((hex) => (
                  <button
                    key={hex}
                    title={hex}
                    onClick={() =>
                      onUpdateState({ backgroundType: 'solid', solidColor: hex })
                    }
                    className={`h-7 rounded-md border transition-transform hover:scale-110 ${
                      state.backgroundType === 'solid' && state.solidColor === hex
                        ? 'border-indigo-400 ring-2 ring-indigo-500/40'
                        : 'border-zinc-500/30'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <label
                  title="Pick custom color"
                  className="flex h-7 cursor-pointer items-center justify-center rounded-md border border-dashed border-zinc-400/60 text-[10px] font-bold hover:border-indigo-400"
                >
                  +
                  <input
                    type="color"
                    value={state.solidColor}
                    onChange={(e) =>
                      onUpdateState({
                        backgroundType: 'solid',
                        solidColor: e.target.value,
                      })
                    }
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className={`border-t ${divider}`} />

            {/* Surface Tuning */}
            <div className="space-y-3.5">
              <SectionHeading title="Atmosphere" />
              {(state.backgroundType === 'wallpaper' ||
                state.backgroundType === 'custom') && (
                <SliderRow
                  label="Backdrop Blur"
                  value={state.backgroundBlur}
                  min={0}
                  max={36}
                  display={`${state.backgroundBlur}px`}
                  onChange={(v) => onUpdateState({ backgroundBlur: v }, false)}
                />
              )}
              <SliderRow
                label="Brightness"
                value={state.backgroundDim}
                min={-0.35}
                max={0.5}
                step={0.02}
                display={`${state.backgroundDim > 0 ? '-' : state.backgroundDim < 0 ? '+' : ''}${Math.round(Math.abs(state.backgroundDim) * 100)}%`}
                onChange={(v) => onUpdateState({ backgroundDim: v }, false)}
              />
              <SliderRow
                label="Spotlight"
                value={state.spotlight}
                min={0}
                max={0.65}
                step={0.02}
                display={`${Math.round(state.spotlight * 100)}%`}
                onChange={(v) => onUpdateState({ spotlight: v }, false)}
              />
              <SliderRow
                label="Vignette"
                value={state.vignette}
                min={0}
                max={0.65}
                step={0.02}
                display={`${Math.round(state.vignette * 100)}%`}
                onChange={(v) => onUpdateState({ vignette: v }, false)}
              />
              <SliderRow
                label="Film Grain"
                value={state.noise}
                min={0}
                max={0.35}
                step={0.01}
                display={`${Math.round(state.noise * 100)}%`}
                onChange={(v) => onUpdateState({ noise: v }, false)}
              />

              {/* Background Pattern */}
              <div className="space-y-2 pt-1">
                <span className="text-[12px] font-medium text-zinc-600 dark:text-zinc-400">
                  Texture Pattern
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['none', 'dots', 'grid'] as BackgroundPattern[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => onUpdateState({ pattern: p })}
                      className={`rounded-lg border py-1.5 text-[11px] font-medium capitalize transition-colors ${
                        state.pattern === p ? btnActive : btnInactive
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                {state.pattern !== 'none' && (
                  <SliderRow
                    label="Pattern Opacity"
                    value={state.patternOpacity}
                    min={0.02}
                    max={0.3}
                    step={0.01}
                    display={`${Math.round(state.patternOpacity * 100)}%`}
                    onChange={(v) => onUpdateState({ patternOpacity: v }, false)}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= CANVAS / FRAME TAB ================= */}
        {activeTab === 'frame' && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <SectionHeading title="Aspect Ratio" />
              <div className="grid grid-cols-2 gap-1.5">
                {ASPECT_RATIOS.map((ar) => {
                  const active = state.aspectRatioId === ar.id;
                  return (
                    <button
                      key={ar.id}
                      onClick={() =>
                        onUpdateState({
                          aspectRatioId: ar.id,
                          canvasWidth: ar.width,
                          canvasHeight: ar.height,
                        })
                      }
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        active ? btnActive : btnInactive
                      }`}
                    >
                      <span className="truncate text-[11px] font-semibold">
                        {ar.label}
                      </span>
                      <span
                        className={`ml-1.5 font-mono text-[10px] shrink-0 ${
                          active ? 'opacity-70' : 'text-zinc-500'
                        }`}
                      >
                        {ar.ratioText}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="space-y-1">
                  <span className="text-[11px] text-zinc-500">Width (px)</span>
                  <input
                    type="number"
                    min={400}
                    max={4000}
                    step={10}
                    value={state.canvasWidth}
                    onChange={(e) =>
                      onUpdateState({
                        aspectRatioId: 'custom',
                        canvasWidth: Math.max(400, Math.min(4000, Number(e.target.value) || 1200)),
                      })
                    }
                    className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-[12px] outline-none focus:border-indigo-400 ${
                      isDark
                        ? 'border-white/10 bg-white/[0.04] text-zinc-100'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-900'
                    }`}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-zinc-500">Height (px)</span>
                  <input
                    type="number"
                    min={400}
                    max={4000}
                    step={10}
                    value={state.canvasHeight}
                    onChange={(e) =>
                      onUpdateState({
                        aspectRatioId: 'custom',
                        canvasHeight: Math.max(400, Math.min(4000, Number(e.target.value) || 1200)),
                      })
                    }
                    className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-[12px] outline-none focus:border-indigo-400 ${
                      isDark
                        ? 'border-white/10 bg-white/[0.04] text-zinc-100'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-900'
                    }`}
                  />
                </label>
              </div>
            </div>

            <div className={`border-t ${divider}`} />

            {/* Spacing & Border Ring */}
            <div className="space-y-3.5">
              <SectionHeading title="Spacing & Ring" />
              <SliderRow
                label="Padding"
                value={state.padding}
                min={0}
                max={160}
                display={`${state.padding}px`}
                onChange={(v) => onUpdateState({ padding: v }, false)}
              />
              {(state.device === 'glass' ||
                state.device === 'safari-dark' ||
                state.device === 'safari-light' ||
                state.device === 'chrome-dark' ||
                state.device === 'chrome-light' ||
                state.device === 'arc-minimal') && (
                <>
                  <SliderRow
                    label="Outer Ring Width"
                    value={state.outerRingWidth}
                    min={0}
                    max={24}
                    display={`${state.outerRingWidth}px`}
                    onChange={(v) => onUpdateState({ outerRingWidth: v }, false)}
                  />
                  {state.outerRingWidth > 0 && (
                    <SliderRow
                      label="Outer Ring Opacity"
                      value={state.outerRingOpacity}
                      min={0}
                      max={0.65}
                      step={0.02}
                      display={`${Math.round(state.outerRingOpacity * 100)}%`}
                      onChange={(v) => onUpdateState({ outerRingOpacity: v }, false)}
                    />
                  )}
                </>
              )}
            </div>

            <div className={`border-t ${divider}`} />

            {/* Offset */}
            <div className="space-y-3.5">
              <SectionHeading
                title="Position"
                action={
                  <button
                    onClick={() => onUpdateState({ offsetX: 0, offsetY: 0 })}
                    className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Center
                  </button>
                }
              />
              <SliderRow
                label="Offset X"
                value={state.offsetX}
                min={-35}
                max={35}
                step={0.5}
                display={`${state.offsetX}%`}
                onChange={(v) => onUpdateState({ offsetX: v }, false)}
              />
              <SliderRow
                label="Offset Y"
                value={state.offsetY}
                min={-35}
                max={35}
                step={0.5}
                display={`${state.offsetY}%`}
                onChange={(v) => onUpdateState({ offsetY: v }, false)}
              />
            </div>
          </div>
        )}

        {/* ================= EFFECTS TAB ================= */}
        {activeTab === 'effects' && (
          <div className="space-y-6">
            {/* Shadows */}
            <div className="space-y-3">
              <SectionHeading title="Shadow & Depth" />
              <div className="grid grid-cols-3 gap-1.5">
                {SHADOW_PRESETS.map((sh) => (
                  <button
                    key={sh.id}
                    onClick={() =>
                      onUpdateState({
                        shadowPreset: sh.id,
                        shadowIntensity: sh.intensity,
                        shadowSpread: sh.spread,
                        useColoredGlow: sh.id === 'glow',
                      })
                    }
                    className={`rounded-lg border py-1.5 text-[11px] font-medium transition-colors ${
                      state.shadowPreset === sh.id ? btnActive : btnInactive
                    }`}
                  >
                    {sh.label}
                  </button>
                ))}
              </div>
              {state.shadowPreset !== 'none' && (
                <>
                  <SliderRow
                    label="Intensity"
                    value={state.shadowIntensity}
                    min={0}
                    max={1.4}
                    step={0.05}
                    display={`${Math.round(state.shadowIntensity * 100)}%`}
                    onChange={(v) => onUpdateState({ shadowIntensity: v }, false)}
                  />
                  <SliderRow
                    label="Spread / Softness"
                    value={state.shadowSpread}
                    min={0}
                    max={100}
                    display={`${state.shadowSpread}`}
                    onChange={(v) => onUpdateState({ shadowSpread: v }, false)}
                  />
                  <SliderRow
                    label="Light Angle"
                    value={state.shadowAngle}
                    min={0}
                    max={360}
                    display={`${state.shadowAngle}°`}
                    onChange={(v) => onUpdateState({ shadowAngle: v }, false)}
                  />
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[12px] text-zinc-600 dark:text-zinc-400">
                      Color-matched glow
                    </span>
                    <button
                      onClick={() =>
                        onUpdateState({ useColoredGlow: !state.useColoredGlow })
                      }
                      className={`h-5 w-9 rounded-full transition-colors ${
                        state.useColoredGlow
                          ? 'bg-indigo-500'
                          : isDark
                          ? 'bg-white/15'
                          : 'bg-zinc-300'
                      }`}
                      aria-label="Toggle color-matched glow"
                    >
                      <span
                        className={`block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                          state.useColoredGlow ? 'translate-x-[19px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className={`border-t ${divider}`} />

            {/* Glare */}
            <div className="space-y-3">
              <SectionHeading title="Glass Reflection" />
              <SliderRow
                label="Screen Glare"
                value={state.glare}
                min={0}
                max={0.55}
                step={0.02}
                display={`${Math.round(state.glare * 100)}%`}
                onChange={(v) => onUpdateState({ glare: v }, false)}
              />
            </div>

            <div className={`border-t ${divider}`} />

            {/* Text Header / Caption */}
            <div className="space-y-3">
              <SectionHeading
                title="Caption / Headline"
                action={
                  <button
                    onClick={() => onUpdateState({ textEnabled: !state.textEnabled })}
                    className={`h-5 w-9 rounded-full transition-colors ${
                      state.textEnabled
                        ? 'bg-indigo-500'
                        : isDark
                        ? 'bg-white/15'
                        : 'bg-zinc-300'
                    }`}
                    aria-label="Toggle text overlay"
                  >
                    <span
                      className={`block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                        state.textEnabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </button>
                }
              />

              {state.textEnabled && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={state.headline}
                    onChange={(e) => onUpdateState({ headline: e.target.value }, false)}
                    placeholder="Headline text"
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-[12px] outline-none focus:border-indigo-400 ${
                      isDark
                        ? 'border-white/10 bg-white/[0.04] text-zinc-100'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-900'
                    }`}
                  />
                  <input
                    type="text"
                    value={state.subheadline}
                    onChange={(e) => onUpdateState({ subheadline: e.target.value }, false)}
                    placeholder="Subheadline (optional)"
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-[12px] outline-none focus:border-indigo-400 ${
                      isDark
                        ? 'border-white/10 bg-white/[0.04] text-zinc-100'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-900'
                    }`}
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['top', 'bottom'] as const).map((pos) => (
                      <button
                        key={pos}
                        onClick={() => onUpdateState({ textPosition: pos })}
                        className={`rounded-lg border py-1 text-[11px] font-medium capitalize ${
                          state.textPosition === pos ? btnActive : btnInactive
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['left', 'center', 'right'] as const).map((al) => (
                      <button
                        key={al}
                        onClick={() => onUpdateState({ textAlign: al })}
                        className={`rounded-lg border py-1 text-[11px] font-medium capitalize ${
                          state.textAlign === al ? btnActive : btnInactive
                        }`}
                      >
                        {al}
                      </button>
                    ))}
                  </div>
                  <SliderRow
                    label="Title Size"
                    value={state.textSize}
                    min={24}
                    max={72}
                    display={`${state.textSize}px`}
                    onChange={(v) => onUpdateState({ textSize: v }, false)}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-zinc-500">Text color</span>
                    <div className="flex items-center gap-1.5">
                      {['#ffffff', '#f4f4f5', '#18181b', '#0f172a'].map((c) => (
                        <button
                          key={c}
                          onClick={() => onUpdateState({ textColor: c })}
                          className={`h-5 w-5 rounded-full border ${
                            state.textColor === c
                              ? 'border-indigo-400 ring-2 ring-indigo-500/40'
                              : 'border-zinc-500/40'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <input
                        type="color"
                        value={state.textColor}
                        onChange={(e) => onUpdateState({ textColor: e.target.value })}
                        className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className={`border-t ${divider}`} />

            {/* Watermark */}
            <div className="space-y-3">
              <SectionHeading
                title="Watermark"
                action={
                  <button
                    onClick={() =>
                      onUpdateState({ watermarkEnabled: !state.watermarkEnabled })
                    }
                    className={`h-5 w-9 rounded-full transition-colors ${
                      state.watermarkEnabled
                        ? 'bg-indigo-500'
                        : isDark
                        ? 'bg-white/15'
                        : 'bg-zinc-300'
                    }`}
                    aria-label="Toggle watermark"
                  >
                    <span
                      className={`block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                        state.watermarkEnabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </button>
                }
              />
              {state.watermarkEnabled && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={state.watermarkText}
                    onChange={(e) =>
                      onUpdateState({ watermarkText: e.target.value }, false)
                    }
                    placeholder="@handle"
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-[12px] outline-none focus:border-indigo-400 ${
                      isDark
                        ? 'border-white/10 bg-white/[0.04] text-zinc-100'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-900'
                    }`}
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['top-left', 'Top Left'],
                        ['top-right', 'Top Right'],
                        ['bottom-left', 'Bottom Left'],
                        ['bottom-right', 'Bottom Right'],
                      ] as Array<[WatermarkPosition, string]>
                    ).map(([pos, label]) => (
                      <button
                        key={pos}
                        onClick={() => onUpdateState({ watermarkPosition: pos })}
                        className={`rounded-lg border py-1 text-[11px] font-medium ${
                          state.watermarkPosition === pos ? btnActive : btnInactive
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['clean', 'badge'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => onUpdateState({ watermarkStyle: st })}
                        className={`rounded-lg border py-1 text-[11px] font-medium capitalize ${
                          state.watermarkStyle === st ? btnActive : btnInactive
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <SliderRow
                    label="Opacity"
                    value={state.watermarkOpacity}
                    min={0.15}
                    max={1}
                    step={0.05}
                    display={`${Math.round(state.watermarkOpacity * 100)}%`}
                    onChange={(v) => onUpdateState({ watermarkOpacity: v }, false)}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= MOTION TAB ================= */}
        {activeTab === 'motion' && (
          <div className="space-y-6">
            {/* One-click Video Presets */}
            <div className="space-y-2.5">
              <SectionHeading title="Video Presets" />
              <div className="grid grid-cols-2 gap-1.5">
                {CURATED_PRESETS.filter((p) => p.category === 'Video').map((vp) => {
                  const active =
                    state.motionPreset === vp.patch.motionPreset &&
                    state.aspectRatioId === vp.patch.aspectRatioId &&
                    state.device === vp.patch.device;
                  return (
                    <button
                      key={vp.id}
                      onClick={() => onUpdateState(vp.patch)}
                      className={`flex flex-col rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        active ? btnActive : btnInactive
                      }`}
                    >
                      <span className="truncate text-[11px] font-semibold">
                        {vp.name}
                      </span>
                      <span
                        className={`mt-0.5 font-mono text-[10px] ${
                          active ? 'opacity-70' : 'text-zinc-500'
                        }`}
                      >
                        {vp.patch.motionDuration ?? 5}s · {vp.patch.canvasWidth}×
                        {vp.patch.canvasHeight}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`border-t ${divider}`} />

            <div className="space-y-2.5">
              <SectionHeading
                title="Camera Motion"
                action={
                  state.motionPreset !== 'none' && (
                    <button
                      onClick={() =>
                        onUpdateState({ motionPlaying: !state.motionPlaying })
                      }
                      className="flex items-center gap-1 text-[11px] font-medium text-indigo-500 dark:text-indigo-300"
                    >
                      {state.motionPlaying ? (
                        <>
                          <Pause className="h-3 w-3" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" /> Play
                        </>
                      )}
                    </button>
                  )
                }
              />

              <div className="grid grid-cols-2 gap-1.5">
                {MOTION_PRESETS.map((m) => {
                  const active = state.motionPreset === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() =>
                        onUpdateState({
                          motionPreset: m.id,
                          motionPlaying: m.id !== 'none',
                        })
                      }
                      title={m.description}
                      className={`flex flex-col rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        active ? btnActive : btnInactive
                      }`}
                    >
                      <div className="truncate text-[11px] font-semibold">
                        {m.label}
                      </div>
                      <div
                        className={`truncate text-[10px] ${
                          active ? 'opacity-70' : 'text-zinc-500'
                        }`}
                      >
                        {m.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {state.motionPreset !== 'none' && (
              <>
                <div className={`border-t ${divider}`} />
                <div className="space-y-3.5">
                  <SectionHeading title="Timing" />
                  <SliderRow
                    label="Loop Duration"
                    value={state.motionDuration}
                    min={2}
                    max={10}
                    step={0.5}
                    display={`${state.motionDuration}s`}
                    onChange={(v) => onUpdateState({ motionDuration: v }, false)}
                  />
                  <SliderRow
                    label="Motion Intensity"
                    value={state.motionIntensity}
                    min={0.25}
                    max={1.6}
                    step={0.05}
                    display={`${Math.round(state.motionIntensity * 100)}%`}
                    onChange={(v) => onUpdateState({ motionIntensity: v }, false)}
                  />
                </div>

                <div className={`border-t ${divider}`} />

                <div className="space-y-2.5">
                  <button
                    onClick={onRecordVideo}
                    disabled={recordingProgress !== null}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold transition-colors disabled:opacity-60 ${
                      isDark
                        ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                        : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    <Video className="h-4 w-4" />
                    <span>
                      {recordingProgress !== null
                        ? `Rendering ${recordingProgress}%…`
                        : 'Export Animated WebM'}
                    </span>
                  </button>
                  {recordingProgress !== null && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-500/20">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all duration-150"
                        style={{ width: `${recordingProgress}%` }}
                      />
                    </div>
                  )}
                  <p className="text-center text-[11px] text-zinc-500">
                    Renders a seamless {state.motionDuration}s WebM video loop directly in your browser.
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
