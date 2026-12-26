import React from 'react';
import { Lock } from 'lucide-react';
import { getFinishById } from '../data/presets';
import type { DeviceFinish, DeviceFrameType } from '../types/mockup';

interface DeviceFrameViewProps {
  frame: DeviceFrameType;
  finish: DeviceFinish;
  imageSrc: string;
  imageAlt: string;
  imageFit: 'cover' | 'contain';
  cornerRadius: number;
  outerRingWidth: number;
  outerRingOpacity: number;
  outerRingColor: string;
  browserUrl: string;
  showFrameControls: boolean;
  glare: number;
  aspectHint?: number; // natural aspect ratio width/height
}

export const DeviceFrameView: React.FC<DeviceFrameViewProps> = ({
  frame,
  finish,
  imageSrc,
  imageAlt,
  imageFit,
  cornerRadius,
  outerRingWidth,
  outerRingOpacity,
  outerRingColor,
  browserUrl,
  showFrameControls,
  glare,
  aspectHint = 1.6,
}) => {
  const fin = getFinishById(finish);

  const isGlassFrame = frame === 'glass';
  const isBrowser =
    frame === 'safari-dark' ||
    frame === 'safari-light' ||
    frame === 'chrome-dark' ||
    frame === 'chrome-light' ||
    frame === 'arc-minimal';

  const effectiveRingWidth =
    frame === 'none'
      ? 0
      : isGlassFrame
      ? Math.max(outerRingWidth, 10)
      : isBrowser
      ? outerRingWidth
      : 0;
  const effectiveRingOpacity = isGlassFrame
    ? Math.max(outerRingOpacity, 0.2)
    : outerRingOpacity;

  const ringStyle: React.CSSProperties =
    effectiveRingWidth > 0 && effectiveRingOpacity > 0
      ? {
          padding: `${effectiveRingWidth}px`,
          backgroundColor: `${outerRingColor}${Math.round(effectiveRingOpacity * 255)
            .toString(16)
            .padStart(2, '0')}`,
          borderRadius: `${cornerRadius + effectiveRingWidth}px`,
          backdropFilter: isGlassFrame ? 'blur(14px) saturate(140%)' : undefined,
          WebkitBackdropFilter: isGlassFrame ? 'blur(14px) saturate(140%)' : undefined,
          boxShadow: isGlassFrame
            ? 'inset 0 1px 0 rgba(255,255,255,0.42), inset 0 0 0 1px rgba(255,255,255,0.28), 0 0 0 1px rgba(0,0,0,0.08)'
            : 'inset 0 0 0 1px rgba(255,255,255,0.22)',
        }
      : {};

  const glareOverlay = glare > 0 && (
    <div
      className="pointer-events-none absolute inset-0 z-20"
      style={{
        background: `linear-gradient(130deg, rgba(255,255,255,${glare * 0.4}) 0%, rgba(255,255,255,${
          glare * 0.1
        }) 36%, rgba(255,255,255,0) 56%)`,
      }}
    />
  );

  const imgEl = (extraClass = '') => (
    <img
      src={imageSrc}
      alt={imageAlt}
      draggable={false}
      referrerPolicy="no-referrer"
      className={`block h-full w-full select-none ${
        imageFit === 'contain' ? 'object-contain bg-zinc-950' : 'object-cover'
      } ${extraClass}`}
    />
  );

  if (frame === 'iphone-16' || frame === 'pixel-9') {
    const isIphone = frame === 'iphone-16';
    return (
      <div
        className="relative h-full max-h-full select-none"
        style={{ aspectRatio: '9 / 19.5' }}
      >
        {/* Outer Metallic Chassis */}
        <div
          className="relative h-full w-full p-[3.6%]"
          style={{
            borderRadius: '15.5% / 7.2%',
            background: `linear-gradient(145deg, ${fin.borderHex} 0%, ${fin.frameHex} 48%, ${fin.borderHex} 100%)`,
            boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,0.28), inset 0 0 4px rgba(0,0,0,0.5)`,
          }}
        >
          {/* Side Hardware Buttons */}
          <div
            className="absolute -left-[2.5px] top-[24%] h-[7%] w-[2.5px] rounded-l-sm"
            style={{ backgroundColor: fin.borderHex }}
          />
          <div
            className="absolute -left-[2.5px] top-[34%] h-[7%] w-[2.5px] rounded-l-sm"
            style={{ backgroundColor: fin.borderHex }}
          />
          <div
            className="absolute -right-[2.5px] top-[29%] h-[11%] w-[2.5px] rounded-r-sm"
            style={{ backgroundColor: fin.borderHex }}
          />

          {/* Black Glass Bezel */}
          <div
            className="relative h-full w-full overflow-hidden bg-[#09090b] p-[2.6%]"
            style={{ borderRadius: '13.5% / 6.2%' }}
          >
            {/* Display Screen */}
            <div
              className="relative h-full w-full overflow-hidden bg-zinc-950"
              style={{ borderRadius: '11.4% / 5.2%' }}
            >
              {imgEl()}
              {glareOverlay}

              {/* Dynamic Island or Punch-hole */}
              {isIphone ? (
                <div className="pointer-events-none absolute left-1/2 top-[2.4%] z-30 h-[3.4%] w-[28%] -translate-x-1/2 rounded-full bg-black shadow-sm" />
              ) : (
                <div className="pointer-events-none absolute left-1/2 top-[2.6%] z-30 h-[2.1%] w-[4.5%] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10" />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (frame === 'ipad-pro') {
    return (
      <div
        className="relative w-full max-w-full select-none"
        style={{ aspectRatio: '4 / 3' }}
      >
        <div
          className="relative h-full w-full p-[4%]"
          style={{
            borderRadius: '5.5% / 7.2%',
            background: `linear-gradient(145deg, ${fin.borderHex} 0%, ${fin.frameHex} 50%, ${fin.borderHex} 100%)`,
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.22)',
          }}
        >
          <div className="pointer-events-none absolute left-1/2 top-[1.8%] h-[1.2%] w-[0.9%] -translate-x-1/2 rounded-full bg-zinc-800" />
          <div
            className="relative h-full w-full overflow-hidden bg-zinc-950 ring-1 ring-black/60"
            style={{ borderRadius: '2.8% / 3.8%' }}
          >
            {imgEl()}
            {glareOverlay}
          </div>
        </div>
      </div>
    );
  }

  if (frame === 'macbook-pro') {
    return (
      <div className="relative flex w-full max-w-full flex-col items-center select-none">
        {/* Lid */}
        <div
          className="relative w-[88%] p-[2%] pb-[1.5%]"
          style={{
            aspectRatio: '16 / 10.45',
            borderTopLeftRadius: '3.2% / 4.8%',
            borderTopRightRadius: '3.2% / 4.8%',
            background: fin.frameHex,
            boxShadow: `inset 0 0 0 1.5px ${fin.borderHex}`,
          }}
        >
          <div
            className="relative h-full w-full overflow-hidden bg-[#09090b] p-[1.2%]"
            style={{ borderTopLeftRadius: '2% / 3%', borderTopRightRadius: '2% / 3%' }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[4px] bg-zinc-950">
              {imgEl()}
              {glareOverlay}
              {/* Camera Notch */}
              <div className="pointer-events-none absolute left-1/2 top-0 z-30 h-[4.5%] w-[14%] -translate-x-1/2 rounded-b-md bg-[#09090b]" />
            </div>
          </div>
        </div>

        {/* Base Aluminum Deck */}
        <div
          className="relative -mt-[2px] w-full overflow-hidden"
          style={{
            height: 'clamp(12px, 3.2vw, 24px)',
            borderBottomLeftRadius: '999px',
            borderBottomRightRadius: '999px',
            borderTopLeftRadius: '4px',
            borderTopRightRadius: '4px',
            background: `linear-gradient(180deg, ${fin.borderHex} 0%, ${fin.frameHex} 45%, ${fin.innerHex} 100%)`,
          }}
        >
          <div className="mx-auto h-[42%] w-[16%] rounded-b-md bg-black/35" />
        </div>
      </div>
    );
  }

  if (frame === 'polaroid') {
    return (
      <div
        className="relative w-full overflow-hidden bg-[#fbfaf8] p-[3.2%] pb-[8.5%] shadow-sm"
        style={{
          borderRadius: `${Math.max(6, cornerRadius * 0.65)}px`,
          border: '1px solid rgba(0,0,0,0.08)',
        }}
      >
        <div
          className="relative w-full overflow-hidden bg-zinc-900"
          style={{
            aspectRatio: `${aspectHint}`,
            borderRadius: `${Math.max(3, cornerRadius * 0.35)}px`,
          }}
        >
          {imgEl()}
          {glareOverlay}
        </div>
      </div>
    );
  }

  const isDark =
    frame === 'safari-dark' || frame === 'chrome-dark' || frame === 'arc-minimal';

  return (
    <div style={ringStyle} className="relative w-full">
      <div
        className="relative w-full overflow-hidden bg-zinc-950"
        style={{
          borderRadius: `${cornerRadius}px`,
          boxShadow: isDark
            ? '0 0 0 1px rgba(255,255,255,0.12)'
            : '0 0 0 1px rgba(15,23,42,0.09)',
        }}
      >
        {isBrowser && (
          <div
            className="relative flex items-center justify-between px-3.5"
            style={{
              height: frame === 'arc-minimal' ? '26px' : '34px',
              backgroundColor:
                frame === 'safari-dark'
                  ? '#1d1e24'
                  : frame === 'chrome-dark'
                  ? '#202229'
                  : frame === 'arc-minimal'
                  ? '#17171b'
                  : frame === 'safari-light'
                  ? '#f3f3f5'
                  : '#e8eaed',
              borderBottom: isDark
                ? '1px solid rgba(255,255,255,0.07)'
                : '1px solid rgba(15,23,42,0.08)',
            }}
          >
            {showFrameControls ? (
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor:
                      frame === 'arc-minimal' ? '#52525b' : '#ff5f57',
                  }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor:
                      frame === 'arc-minimal' ? '#52525b' : '#febc2e',
                  }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor:
                      frame === 'arc-minimal' ? '#52525b' : '#28c840',
                  }}
                />
              </div>
            ) : (
              <div className="w-10" />
            )}

            {frame !== 'arc-minimal' && browserUrl && (
              <div
                className={`flex max-w-[52%] items-center justify-center gap-1.5 truncate rounded-md px-3 py-0.5 text-[11px] font-medium ${
                  isDark
                    ? 'bg-white/[0.07] text-zinc-300'
                    : 'bg-black/[0.055] text-zinc-600'
                }`}
              >
                <Lock className="h-2.5 w-2.5 shrink-0 opacity-60" />
                <span className="truncate">{browserUrl}</span>
              </div>
            )}

            <div className="w-10" />
          </div>
        )}

        <div
          className="relative w-full overflow-hidden bg-zinc-950"
          style={{ aspectRatio: `${aspectHint}` }}
        >
          {imgEl()}
        </div>

        {glareOverlay}
      </div>
    </div>
  );
};
