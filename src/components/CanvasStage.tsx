import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Grid,
  Hand,
  Maximize2,
  Minus,
  Move3d,
  Plus,
  Redo2,
  Shuffle,
  Undo2,
  Upload,
} from 'lucide-react';
import { getGradientById, getWallpaperById } from '../data/presets';
import type {
  DeviceFrameType,
  DragToolMode,
  ExtractedPalette,
  MockupState,
} from '../types/mockup';
import { computeMotionDelta } from '../utils/motionMath';
import { DeviceFrameView } from './DeviceFrameView';

interface CanvasStageProps {
  state: MockupState;
  palette: ExtractedPalette | null;
  dragMode: DragToolMode;
  onDragModeChange: (mode: DragToolMode) => void;
  showGuides: boolean;
  onToggleGuides: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onRandomize: () => void;
  onCopyPng: () => Promise<void>;
  onUpdateState: (patch: Partial<MockupState>, recordHistory?: boolean) => void;
  onDropImage: (file: File) => void;
  isDark: boolean;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  state,
  palette,
  dragMode,
  onDragModeChange,
  showGuides,
  onToggleGuides,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onRandomize,
  onCopyPng,
  onUpdateState,
  onDropImage,
  isDark,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 900, height: 640 });
  const [userZoom, setUserZoom] = useState(1);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [copiedFlash, setCopiedFlash] = useState(false);
  const [primaryAspect, setPrimaryAspect] = useState(1.6);
  const [secondaryAspect, setSecondaryAspect] = useState(0.46);
  const [motionProgress, setMotionProgress] = useState(0);

  // Measure available stage space
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Track natural image aspect ratios
  useEffect(() => {
    if (!state.primaryImage) return;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setPrimaryAspect(img.naturalWidth / img.naturalHeight);
      }
    };
    img.src = state.primaryImage;
  }, [state.primaryImage]);

  useEffect(() => {
    if (!state.secondaryImage) return;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setSecondaryAspect(img.naturalWidth / img.naturalHeight);
      }
    };
    img.src = state.secondaryImage;
  }, [state.secondaryImage]);

  // Motion animation loop
  useEffect(() => {
    if (state.motionPreset === 'none' || !state.motionPlaying) {
      setMotionProgress(0);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const durationMs = Math.max(1500, state.motionDuration * 1000);
    const tick = (now: number) => {
      setMotionProgress(((now - start) % durationMs) / durationMs);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [state.motionPreset, state.motionPlaying, state.motionDuration]);

  // Compute fitted display dimensions for the mockup canvas
  const canvasDims = useMemo(() => {
    const availW = Math.max(240, stageSize.width - 72);
    const availH = Math.max(200, stageSize.height - 124);
    const ratio = state.canvasWidth / state.canvasHeight;
    let w = availW;
    let h = w / ratio;
    if (h > availH) {
      h = availH;
      w = h * ratio;
    }
    return { w: Math.round(w), h: Math.round(h) };
  }, [stageSize.width, stageSize.height, state.canvasWidth, state.canvasHeight]);

  // Interactive pointer drag (move X/Y or 3D tilt)
  const dragStartRef = useRef<{
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    rotateX: number;
    rotateY: number;
    mode: DragToolMode;
    recorded: boolean;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const effectiveMode: DragToolMode = e.altKey || e.shiftKey ? 'tilt' : dragMode;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: state.offsetX,
      offsetY: state.offsetY,
      rotateX: state.rotateX,
      rotateY: state.rotateY,
      mode: effectiveMode,
      recorded: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const shouldRecord = !start.recorded && (Math.abs(dx) > 2 || Math.abs(dy) > 2);
    if (shouldRecord) start.recorded = true;
    if (start.mode === 'tilt') {
      const nextY = Math.max(-32, Math.min(32, start.rotateY + dx * 0.18));
      const nextX = Math.max(-32, Math.min(32, start.rotateX - dy * 0.18));
      onUpdateState(
        {
          rotateX: Math.round(nextX * 2) / 2,
          rotateY: Math.round(nextY * 2) / 2,
        },
        shouldRecord
      );
    } else {
      const pctX = (dx / Math.max(100, canvasDims.w * userZoom)) * 100;
      const pctY = (dy / Math.max(100, canvasDims.h * userZoom)) * 100;
      onUpdateState(
        {
          offsetX: Math.round(Math.max(-40, Math.min(40, start.offsetX + pctX)) * 10) / 10,
          offsetY: Math.round(Math.max(-40, Math.min(40, start.offsetY + pctY)) * 10) / 10,
        },
        shouldRecord
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.0025;
      setUserZoom((z) => Math.max(0.45, Math.min(2, +(z + delta).toFixed(2))));
    }
  };

  const handleCopyClick = async () => {
    await onCopyPng();
    setCopiedFlash(true);
    window.setTimeout(() => setCopiedFlash(false), 1800);
  };

  // Compute live background CSS
  const backgroundCss = useMemo(() => {
    if (state.backgroundType === 'transparent') return undefined;
    if (state.backgroundType === 'solid') return state.solidColor;
    if (state.backgroundType === 'gradient' || state.backgroundType === 'mesh') {
      return getGradientById(state.gradientId).css;
    }
    return '#111216';
  }, [state.backgroundType, state.solidColor, state.gradientId]);

  const bgImageSrc = useMemo(() => {
    if (state.backgroundType === 'custom' && state.customBackground) {
      return state.customBackground;
    }
    if (state.backgroundType === 'wallpaper') {
      return getWallpaperById(state.wallpaperId).src;
    }
    return null;
  }, [state.backgroundType, state.customBackground, state.wallpaperId]);

  // Compute live shadow CSS
  const shadowCss = useMemo(() => {
    if (state.shadowPreset === 'none' || state.shadowIntensity <= 0) return 'none';
    const rad = ((state.shadowAngle - 90) * Math.PI) / 180;
    const dist = state.shadowSpread * 0.42;
    const sx = Math.cos(rad) * dist;
    const sy = Math.sin(rad) * dist + state.shadowSpread * 0.22;
    const blur = state.shadowSpread * (state.shadowPreset === 'hard' ? 0.35 : 1.25);
    const hex = state.useColoredGlow && palette ? palette.vibrant : state.shadowColor;
    const r = parseInt(hex.slice(1, 3) || '00', 16) || 0;
    const g = parseInt(hex.slice(3, 5) || '00', 16) || 0;
    const b = parseInt(hex.slice(5, 7) || '00', 16) || 0;
    const a1 = Math.min(0.75, state.shadowIntensity * 0.48);
    const a2 = Math.min(0.5, state.shadowIntensity * 0.26);
    if (state.shadowPreset === 'hard') {
      return `${sx * 0.55}px ${sy * 0.55}px 0px rgba(${r},${g},${b},${a1})`;
    }
    return `${sx}px ${sy}px ${blur}px rgba(${r},${g},${b},${a1}), 0px ${sy * 0.3}px ${
      blur * 0.35
    }px rgba(${r},${g},${b},${a2})`;
  }, [
    state.shadowPreset,
    state.shadowIntensity,
    state.shadowAngle,
    state.shadowSpread,
    state.shadowColor,
    state.useColoredGlow,
    palette,
  ]);

  const motion =
    state.motionPreset !== 'none' && state.motionPlaying
      ? computeMotionDelta(state.motionPreset, motionProgress, state.motionIntensity)
      : { dx: 0, dy: 0, dScale: 0, dRotateX: 0, dRotateY: 0, dRotateZ: 0 };

  const padPx = Math.round(state.padding * (Math.min(canvasDims.w, canvasDims.h) / 960));
  const rx = state.rotateX + motion.dRotateX;
  const ry = state.rotateY + motion.dRotateY;
  const rz = state.rotateZ + motion.dRotateZ;
  const txPct = state.offsetX + motion.dx;
  const tyPct = state.offsetY + motion.dy;
  const sc = state.scale + motion.dScale;

  const isPhoneDevice = state.device === 'iphone-16' || state.device === 'pixel-9';
  const scaledTextPx = Math.max(
    14,
    Math.round(state.textSize * (Math.min(canvasDims.w, canvasDims.h) / 1000) * 1.15)
  );
  const scaledSubPx = Math.max(10, Math.round(scaledTextPx * 0.44));
  const scaledCorner = Math.max(
    0,
    Math.round(state.cornerRadius * (Math.min(canvasDims.w, canvasDims.h) / 680))
  );
  const scaledRingW = Math.max(
    0,
    Math.round(state.outerRingWidth * (Math.min(canvasDims.w, canvasDims.h) / 760))
  );

  const desktopFrameForSuite: DeviceFrameType =
    state.device === 'iphone-16' || state.device === 'pixel-9' || state.device === 'ipad-pro'
      ? 'safari-dark'
      : state.device;

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFile(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
          onDropImage(file);
        }
      }}
      className={`relative flex flex-1 flex-col items-center justify-center overflow-hidden select-none transition-colors ${
        isDark ? 'studio-well-dark' : 'studio-well-light'
      }`}
    >
      {/* Main Artboard Frame */}
      <div
        className="transition-transform duration-150 ease-out"
        style={{
          transform: `scale(${userZoom})`,
          transformOrigin: 'center center',
        }}
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title={
            dragMode === 'tilt'
              ? 'Drag to tilt 3D perspective'
              : 'Drag to reposition · Hold Alt to tilt 3D'
          }
          className={`relative overflow-hidden shadow-[0_28px_90px_rgba(0,0,0,0.45)] ring-1 ${
            isDark ? 'ring-white/10' : 'ring-black/10'
          } ${
            state.backgroundType === 'transparent' ? 'checkerboard-bg' : ''
          } ${dragMode === 'tilt' ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
          style={{
            width: `${canvasDims.w}px`,
            height: `${canvasDims.h}px`,
            borderRadius: '10px',
            background: backgroundCss,
          }}
        >
          {/* Wallpaper / Custom Image Background Layer */}
          {bgImageSrc && state.backgroundType !== 'transparent' && (
            <img
              src={bgImageSrc}
              alt="Studio backdrop"
              draggable={false}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{
                filter: state.backgroundBlur > 0 ? `blur(${state.backgroundBlur}px)` : undefined,
                transform: state.backgroundBlur > 0 ? 'scale(1.08)' : undefined,
              }}
            />
          )}

          {/* Background Dim / Brighten */}
          {state.backgroundType !== 'transparent' && state.backgroundDim !== 0 && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor:
                  state.backgroundDim > 0
                    ? `rgba(0,0,0,${Math.min(0.65, state.backgroundDim)})`
                    : `rgba(255,255,255,${Math.min(0.5, -state.backgroundDim)})`,
              }}
            />
          )}

          {/* Subtle Pattern Overlay */}
          {state.backgroundType !== 'transparent' &&
            state.pattern !== 'none' &&
            state.patternOpacity > 0 && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: state.patternOpacity,
                  backgroundImage:
                    state.pattern === 'dots'
                      ? 'radial-gradient(rgba(255,255,255,0.9) 1.2px, transparent 1.2px)'
                      : 'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
                  backgroundSize: state.pattern === 'dots' ? '22px 22px' : '34px 34px',
                }}
              />
            )}

          {/* Spotlight */}
          {state.backgroundType !== 'transparent' && state.spotlight > 0 && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(ellipse at 50% 10%, rgba(255,255,255,${
                  state.spotlight * 0.45
                }) 0%, rgba(255,255,255,0) 68%)`,
              }}
            />
          )}

          {/* Vignette */}
          {state.backgroundType !== 'transparent' && state.vignette > 0 && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,${Math.min(
                  0.85,
                  state.vignette * 0.85
                )}) 100%)`,
              }}
            />
          )}

          {/* Subtle Film Grain */}
          {state.backgroundType !== 'transparent' && state.noise > 0 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              style={{ opacity: state.noise * 0.36 }}
            >
              <filter id="fc-grain">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.82"
                  numOctaves="2"
                  stitchTiles="stitch"
                />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect width="100%" height="100%" filter="url(#fc-grain)" />
            </svg>
          )}

          {/* Original Image Peek (Before/After) */}
          {isPeeking ? (
            <div className="relative z-40 flex h-full w-full items-center justify-center bg-zinc-950 p-4">
              <img
                src={state.primaryImage}
                alt="Original screenshot"
                className="max-h-full max-w-full rounded-md object-contain"
              />
              <div className="absolute top-3 left-3 rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                Original screenshot
              </div>
            </div>
          ) : (
            <div
              className="relative z-10 flex h-full w-full flex-col"
              style={{ padding: `${padPx}px` }}
            >
              {/* Top Text Overlay */}
              {state.textEnabled &&
                state.textPosition === 'top' &&
                (state.headline || state.subheadline) && (
                  <div
                    className="pointer-events-none mb-4 shrink-0 px-2"
                    style={{
                      textAlign: state.textAlign,
                      color: state.textColor,
                    }}
                  >
                    {state.headline && (
                      <div
                        className="font-display font-bold leading-tight tracking-tight"
                        style={{ fontSize: `${scaledTextPx}px` }}
                      >
                        {state.headline}
                      </div>
                    )}
                    {state.subheadline && (
                      <div
                        className="mt-1 opacity-75"
                        style={{ fontSize: `${scaledSubPx}px` }}
                      >
                        {state.subheadline}
                      </div>
                    )}
                  </div>
                )}

              {/* Mockup 3D Stage */}
              <div
                className="relative flex min-h-0 flex-1 items-center justify-center"
                style={{ perspective: `${state.perspective}px` }}
              >
                <div
                  className="pointer-events-none relative flex max-h-full max-w-full items-center justify-center will-change-transform"
                  style={{
                    width:
                      state.layout === 'single' && isPhoneDevice
                        ? 'auto'
                        : state.layout === 'dual-phone'
                        ? '88%'
                        : state.layout === 'desktop-mobile'
                        ? '92%'
                        : state.layout === 'stack'
                        ? '84%'
                        : '100%',
                    height:
                      state.layout === 'single' && isPhoneDevice ? '96%' : 'auto',
                    maxHeight: '100%',
                    transform: `translate3d(${txPct}%, ${tyPct}%, 0) scale(${sc}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
                    transformStyle: 'preserve-3d',
                    filter: shadowCss !== 'none' ? `drop-shadow(${shadowCss})` : undefined,
                  }}
                >
                  {state.layout === 'dual-phone' && (
                    <div
                      className="flex items-center justify-center gap-5"
                      style={{ height: `${Math.round(canvasDims.h * 0.72)}px` }}
                    >
                      <div className="h-full translate-y-3">
                        <DeviceFrameView
                          frame="iphone-16"
                          finish={state.finish}
                          imageSrc={state.primaryImage}
                          imageAlt="Primary mobile screen"
                          imageFit={state.imageFit}
                          cornerRadius={scaledCorner}
                          outerRingWidth={0}
                          outerRingOpacity={0}
                          outerRingColor={state.outerRingColor}
                          browserUrl=""
                          showFrameControls={false}
                          glare={state.glare}
                        />
                      </div>
                      <div className="h-full -translate-y-2">
                        <DeviceFrameView
                          frame="iphone-16"
                          finish={state.finish}
                          imageSrc={state.secondaryImage || state.primaryImage}
                          imageAlt="Secondary mobile screen"
                          imageFit={state.imageFit}
                          cornerRadius={scaledCorner}
                          outerRingWidth={0}
                          outerRingOpacity={0}
                          outerRingColor={state.outerRingColor}
                          browserUrl=""
                          showFrameControls={false}
                          glare={state.glare}
                        />
                      </div>
                    </div>
                  )}

                  {state.layout === 'desktop-mobile' && (
                    <div className="relative w-full pr-[10%] pb-[4%]">
                      <DeviceFrameView
                        frame={desktopFrameForSuite}
                        finish={state.finish}
                        imageSrc={state.primaryImage}
                        imageAlt="Desktop screen"
                        imageFit={state.imageFit}
                        cornerRadius={scaledCorner}
                        outerRingWidth={scaledRingW}
                        outerRingOpacity={state.outerRingOpacity}
                        outerRingColor={state.outerRingColor}
                        browserUrl={state.browserUrl}
                        showFrameControls={state.showFrameControls}
                        glare={state.glare}
                        aspectHint={primaryAspect}
                      />
                      <div
                        className="absolute bottom-0 right-0 z-20 drop-shadow-[0_20px_38px_rgba(0,0,0,0.55)]"
                        style={{ height: '78%' }}
                      >
                        <DeviceFrameView
                          frame="iphone-16"
                          finish={state.finish}
                          imageSrc={state.secondaryImage || state.primaryImage}
                          imageAlt="Mobile companion screen"
                          imageFit={state.imageFit}
                          cornerRadius={scaledCorner}
                          outerRingWidth={0}
                          outerRingOpacity={0}
                          outerRingColor={state.outerRingColor}
                          browserUrl=""
                          showFrameControls={false}
                          glare={state.glare}
                        />
                      </div>
                    </div>
                  )}

                  {state.layout === 'stack' && (
                    <div className="relative w-full pt-[6%] pr-[7%]">
                      <div className="absolute right-0 top-0 w-[93%] opacity-80">
                        <DeviceFrameView
                          frame={state.device}
                          finish={state.finish}
                          imageSrc={state.secondaryImage || state.primaryImage}
                          imageAlt="Background layer"
                          imageFit={state.imageFit}
                          cornerRadius={scaledCorner}
                          outerRingWidth={scaledRingW}
                          outerRingOpacity={state.outerRingOpacity}
                          outerRingColor={state.outerRingColor}
                          browserUrl={state.browserUrl}
                          showFrameControls={state.showFrameControls}
                          glare={state.glare * 0.5}
                          aspectHint={secondaryAspect > 1 ? secondaryAspect : primaryAspect}
                        />
                      </div>
                      <div className="relative z-10 w-[93%] drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
                        <DeviceFrameView
                          frame={state.device}
                          finish={state.finish}
                          imageSrc={state.primaryImage}
                          imageAlt="Foreground layer"
                          imageFit={state.imageFit}
                          cornerRadius={scaledCorner}
                          outerRingWidth={scaledRingW}
                          outerRingOpacity={state.outerRingOpacity}
                          outerRingColor={state.outerRingColor}
                          browserUrl={state.browserUrl}
                          showFrameControls={state.showFrameControls}
                          glare={state.glare}
                          aspectHint={primaryAspect}
                        />
                      </div>
                    </div>
                  )}

                  {state.layout === 'single' && (
                    <DeviceFrameView
                      frame={state.device}
                      finish={state.finish}
                      imageSrc={state.primaryImage}
                      imageAlt={state.primaryImageName}
                      imageFit={state.imageFit}
                      cornerRadius={scaledCorner}
                      outerRingWidth={scaledRingW}
                      outerRingOpacity={state.outerRingOpacity}
                      outerRingColor={state.outerRingColor}
                      browserUrl={state.browserUrl}
                      showFrameControls={state.showFrameControls}
                      glare={state.glare}
                      aspectHint={primaryAspect}
                    />
                  )}
                </div>
              </div>

              {/* Bottom Text Overlay */}
              {state.textEnabled &&
                state.textPosition === 'bottom' &&
                (state.headline || state.subheadline) && (
                  <div
                    className="pointer-events-none mt-4 shrink-0 px-2"
                    style={{
                      textAlign: state.textAlign,
                      color: state.textColor,
                    }}
                  >
                    {state.headline && (
                      <div
                        className="font-display font-bold leading-tight tracking-tight"
                        style={{ fontSize: `${scaledTextPx}px` }}
                      >
                        {state.headline}
                      </div>
                    )}
                    {state.subheadline && (
                      <div
                        className="mt-1 opacity-75"
                        style={{ fontSize: `${scaledSubPx}px` }}
                      >
                        {state.subheadline}
                      </div>
                    )}
                  </div>
                )}
            </div>
          )}

          {/* Watermark */}
          {!isPeeking && state.watermarkEnabled && state.watermarkText.trim() && (
            <div
              className={`pointer-events-none absolute z-30 font-display text-[12px] font-semibold tracking-tight ${
                state.watermarkPosition.includes('bottom') ? 'bottom-4' : 'top-4'
              } ${
                state.watermarkPosition.includes('right') ? 'right-5' : 'left-5'
              } ${
                state.watermarkStyle === 'badge'
                  ? 'rounded-full border border-white/20 bg-black/45 px-3 py-1 text-white backdrop-blur-md'
                  : ''
              }`}
              style={{
                opacity: state.watermarkOpacity,
                color: state.watermarkStyle === 'badge' ? '#ffffff' : state.textColor,
              }}
            >
              {state.watermarkText}
            </div>
          )}

          {/* Alignment / Rule-of-Thirds Guides */}
          {showGuides && (
            <div className="pointer-events-none absolute inset-0 z-40">
              <div className="absolute inset-y-0 left-1/3 w-px bg-cyan-400/35" />
              <div className="absolute inset-y-0 left-2/3 w-px bg-cyan-400/35" />
              <div className="absolute inset-x-0 top-1/3 h-px bg-cyan-400/35" />
              <div className="absolute inset-x-0 top-2/3 h-px bg-cyan-400/35" />
              <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-white/30" />
              <div className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-white/30" />
            </div>
          )}
        </div>
      </div>

      {/* Drag & Drop File Overlay */}
      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-4 z-50 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-400 bg-zinc-950/80 backdrop-blur-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <Upload className="h-6 w-6" />
          </div>
          <p className="font-display text-base font-semibold text-white">
            Drop screenshot to frame it
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Supports PNG, JPG, and WebP images
          </p>
        </div>
      )}

      {/* Subtle top-left resolution readout */}
      <div
        className={`pointer-events-none absolute left-4 top-3 font-mono text-[11px] ${
          isDark ? 'text-zinc-500' : 'text-zinc-500'
        }`}
      >
        {state.canvasWidth} × {state.canvasHeight} px
        {state.motionPreset !== 'none' && state.motionPlaying ? ' · Live motion' : ''}
      </div>

      {/* Floating Bottom Studio Action Bar */}
      <div
        className={`absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-xl border px-2 py-1.5 shadow-xl backdrop-blur-md ${
          isDark
            ? 'border-white/10 bg-[#141418]/90 text-zinc-300'
            : 'border-zinc-900/10 bg-white/90 text-zinc-700'
        }`}
      >
        {/* Undo / Redo */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
          className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-zinc-300 dark:bg-white/10" />

        {/* Pointer Mode: Move vs 3D Tilt */}
        <button
          onClick={() => onDragModeChange('position')}
          title="Drag to move position"
          aria-label="Move tool"
          className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            dragMode === 'position'
              ? isDark
                ? 'bg-white text-zinc-900'
                : 'bg-zinc-900 text-white'
              : 'hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <Hand className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Move</span>
        </button>
        <button
          onClick={() => onDragModeChange('tilt')}
          title="Drag directly to tilt 3D perspective"
          aria-label="3D Tilt tool"
          className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            dragMode === 'tilt'
              ? isDark
                ? 'bg-white text-zinc-900'
                : 'bg-zinc-900 text-white'
              : 'hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <Move3d className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tilt 3D</span>
        </button>

        <div className="mx-1 h-4 w-px bg-zinc-300 dark:bg-white/10" />

        {/* Randomize Style */}
        <button
          onClick={onRandomize}
          title="Shuffle style (R)"
          aria-label="Shuffle style"
          className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10"
        >
          <Shuffle className="h-3.5 w-3.5" />
        </button>

        {/* Guides */}
        <button
          onClick={onToggleGuides}
          title="Toggle composition guides (G)"
          aria-label="Toggle guides"
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            showGuides
              ? 'bg-indigo-500/20 text-indigo-500 dark:text-indigo-300'
              : 'hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <Grid className="h-3.5 w-3.5" />
        </button>

        {/* Peek Original */}
        <button
          onPointerDown={() => setIsPeeking(true)}
          onPointerUp={() => setIsPeeking(false)}
          onPointerLeave={() => setIsPeeking(false)}
          title="Hold to compare original screenshot"
          aria-label="Hold to compare original"
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            isPeeking
              ? 'bg-indigo-500/20 text-indigo-500 dark:text-indigo-300'
              : 'hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 hidden h-4 w-px bg-zinc-300 dark:bg-white/10 md:block" />

        {/* Zoom Controls */}
        <div className="hidden items-center gap-0.5 md:flex">
          <button
            onClick={() => setUserZoom((z) => Math.max(0.45, +(z - 0.1).toFixed(2)))}
            title="Zoom out"
            aria-label="Zoom out"
            className="flex h-8 w-7 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            onClick={() => setUserZoom(1)}
            title="Reset zoom to fit (F)"
            className="min-w-[44px] rounded-lg px-1.5 py-1 font-mono text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/10"
          >
            {Math.round(userZoom * 100)}%
          </button>
          <button
            onClick={() => setUserZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)))}
            title="Zoom in"
            aria-label="Zoom in"
            className="flex h-8 w-7 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            onClick={() => setUserZoom(1)}
            title="Fit to screen"
            aria-label="Fit to screen"
            className="flex h-8 w-7 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>

        <div className="mx-1 h-4 w-px bg-zinc-300 dark:bg-white/10" />

        {/* Instant Copy PNG */}
        <button
          onClick={handleCopyClick}
          title="Copy high-res PNG to clipboard (Ctrl+C)"
          className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            copiedFlash
              ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
              : 'hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          {copiedFlash ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedFlash ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
};
