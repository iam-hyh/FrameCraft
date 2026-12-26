export type LayoutMode = 'single' | 'desktop-mobile' | 'dual-phone' | 'stack';

export type DeviceFrameType =
  | 'none'
  | 'glass'
  | 'safari-dark'
  | 'safari-light'
  | 'chrome-dark'
  | 'chrome-light'
  | 'arc-minimal'
  | 'iphone-16'
  | 'pixel-9'
  | 'ipad-pro'
  | 'macbook-pro'
  | 'polaroid';

export type DeviceFinish = 'obsidian' | 'titanium' | 'silver' | 'desert' | 'cobalt';

export type BackgroundType = 'wallpaper' | 'gradient' | 'mesh' | 'solid' | 'custom' | 'transparent';

export type BackgroundPattern = 'none' | 'dots' | 'grid';

export type ShadowPresetId = 'none' | 'soft' | 'studio' | 'float' | 'hard' | 'glow';

export type MotionPresetId =
  | 'none'
  | 'float'
  | 'tilt'
  | 'zoom'
  | 'orbit'
  | 'sweep'
  | 'pendulum'
  | 'glide-up'
  | 'dolly-pan'
  | 'turntable'
  | 'pulse-pop'
  | 'isometric-breathe';

export type WatermarkPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export type TextPosition = 'top' | 'bottom';

export type ExportFormat = 'png' | 'jpeg' | 'webp';

export type InspectorTab = 'mockup' | 'background' | 'frame' | 'effects' | 'motion';

export type DragToolMode = 'position' | 'tilt';

export interface AspectRatioPreset {
  id: string;
  label: string;
  group: 'Social' | 'Product' | 'Display' | 'Custom';
  width: number;
  height: number;
  ratioText: string;
}

export interface GradientPreset {
  id: string;
  label: string;
  category: 'Dark' | 'Vibrant' | 'Soft' | 'Warm' | 'Neutral';
  type: 'linear' | 'mesh';
  angle?: number;
  stops: string[];
  css: string;
}

export interface WallpaperItem {
  id: string;
  label: string;
  src: string;
  tone: 'dark' | 'light';
  accent: string;
}

export interface ExtractedPalette {
  dominant: string;
  vibrant: string;
  muted: string;
  dark: string;
  light: string;
  swatches: string[];
}

export interface MockupState {
  // Media sources
  primaryImage: string;
  primaryImageName: string;
  secondaryImage: string;
  secondaryImageName: string;
  imageFit: 'cover' | 'contain';

  // Layout & Device
  layout: LayoutMode;
  device: DeviceFrameType;
  finish: DeviceFinish;
  browserUrl: string;
  showFrameControls: boolean;

  // Geometry & 3D
  scale: number; // 0.35 to 1.35
  padding: number; // 0 to 160 px (relative to 1200 base)
  cornerRadius: number; // 0 to 48
  outerRingWidth: number; // 0 to 24
  outerRingOpacity: number; // 0 to 0.8
  outerRingColor: string;
  offsetX: number; // -40 to 40 (%)
  offsetY: number; // -40 to 40 (%)
  rotateZ: number; // -25 to 25 deg
  rotateX: number; // -32 to 32 deg
  rotateY: number; // -32 to 32 deg
  perspective: number; // 600 to 2200

  // Aspect ratio
  aspectRatioId: string;
  canvasWidth: number;
  canvasHeight: number;

  // Background
  backgroundType: BackgroundType;
  wallpaperId: string;
  customBackground: string | null;
  gradientId: string;
  customGradientStops: [string, string, string?];
  customGradientAngle: number;
  solidColor: string;
  backgroundBlur: number; // 0 to 40
  backgroundDim: number; // -0.4 to 0.5
  noise: number; // 0 to 0.35
  vignette: number; // 0 to 0.7
  spotlight: number; // 0 to 0.65
  pattern: BackgroundPattern;
  patternOpacity: number; // 0 to 0.3

  // Effects & Shadow
  shadowPreset: ShadowPresetId;
  shadowIntensity: number; // 0 to 1.5
  shadowAngle: number; // 0 to 360 deg
  shadowSpread: number; // 0 to 100
  shadowColor: string;
  useColoredGlow: boolean;
  glare: number; // 0 to 0.55

  // Text Header / Caption
  textEnabled: boolean;
  textPosition: TextPosition;
  headline: string;
  subheadline: string;
  textAlign: 'left' | 'center' | 'right';
  textColor: string;
  textSize: number; // 24 to 72

  // Watermark
  watermarkEnabled: boolean;
  watermarkText: string;
  watermarkPosition: WatermarkPosition;
  watermarkOpacity: number; // 0.1 to 1
  watermarkStyle: 'clean' | 'badge';

  // Motion
  motionPreset: MotionPresetId;
  motionDuration: number; // 2 to 10 sec
  motionIntensity: number; // 0.2 to 1.6
  motionPlaying: boolean;
}

export interface StudioPreset {
  id: string;
  name: string;
  category: 'SaaS' | 'Mobile' | 'Social' | 'Editorial' | 'Video' | 'Saved';
  description: string;
  isCustom?: boolean;
  patch: Partial<MockupState>;
}

export interface ExportSettings {
  format: ExportFormat;
  scale: 1 | 2 | 3;
  quality: number; // 0.5 to 1
  filename: string;
  transparent: boolean;
}
