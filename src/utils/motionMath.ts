import type { MotionPresetId } from '../types/mockup';

export interface MotionDelta {
  dx: number; // % of canvas width
  dy: number; // % of canvas height
  dScale: number;
  dRotateX: number;
  dRotateY: number;
  dRotateZ: number;
}

export function computeMotionDelta(
  preset: MotionPresetId,
  progress: number, // 0..1 looping
  intensity: number
): MotionDelta {
  if (preset === 'none') {
    return { dx: 0, dy: 0, dScale: 0, dRotateX: 0, dRotateY: 0, dRotateZ: 0 };
  }
  const t = progress * Math.PI * 2;
  const k = intensity;

  switch (preset) {
    case 'float':
      return {
        dx: 0,
        dy: Math.sin(t) * 2.1 * k,
        dScale: Math.sin(t) * 0.015 * k,
        dRotateX: Math.cos(t) * 1.6 * k,
        dRotateY: 0,
        dRotateZ: Math.sin(t * 0.5) * 0.6 * k,
      };
    case 'tilt':
      return {
        dx: 0,
        dy: Math.sin(t * 2) * 0.8 * k,
        dScale: 0,
        dRotateX: Math.sin(t) * 7.5 * k,
        dRotateY: Math.cos(t) * 10.5 * k,
        dRotateZ: Math.sin(t) * 1.2 * k,
      };
    case 'zoom':
      return {
        dx: 0,
        dy: 0,
        dScale: (0.5 - 0.5 * Math.cos(t)) * 0.14 * k - 0.04 * k,
        dRotateX: Math.sin(t) * 2.5 * k,
        dRotateY: 0,
        dRotateZ: 0,
      };
    case 'orbit':
      return {
        dx: Math.sin(t) * 1.8 * k,
        dy: Math.sin(t * 2) * 1.1 * k,
        dScale: Math.cos(t) * 0.03 * k,
        dRotateX: Math.cos(t) * 8 * k,
        dRotateY: Math.sin(t) * 11 * k,
        dRotateZ: Math.sin(t) * 1.8 * k,
      };
    case 'sweep':
      return {
        dx: Math.sin(t) * 2.8 * k,
        dy: Math.cos(t) * 0.8 * k,
        dScale: (0.5 - 0.5 * Math.cos(t * 2)) * 0.04 * k,
        dRotateX: 4 * k,
        dRotateY: Math.sin(t) * 16 * k,
        dRotateZ: Math.sin(t) * -2.2 * k,
      };
    case 'pendulum':
      return {
        dx: Math.sin(t) * 2.4 * k,
        dy: Math.abs(Math.sin(t)) * -1.2 * k,
        dScale: 0,
        dRotateX: 2.5 * k,
        dRotateY: Math.sin(t) * 7 * k,
        dRotateZ: Math.sin(t) * 5.2 * k,
      };
    case 'glide-up': {
      // Ease up from below, hover gently, ease back down smoothly for a seamless loop
      const wave = 0.5 - 0.5 * Math.cos(t);
      const eased = wave * wave * (3 - 2 * wave);
      return {
        dx: 0,
        dy: (1 - eased) * 5.5 * k - 1.5 * k,
        dScale: (eased - 0.5) * 0.06 * k,
        dRotateX: (1 - eased) * 10 * k,
        dRotateY: 0,
        dRotateZ: 0,
      };
    }
    case 'dolly-pan':
      return {
        dx: Math.sin(t) * 4.2 * k,
        dy: 0,
        dScale: (0.5 - 0.5 * Math.cos(t)) * 0.08 * k - 0.02 * k,
        dRotateX: 3 * k,
        dRotateY: Math.sin(t) * -12 * k,
        dRotateZ: 0,
      };
    case 'turntable':
      return {
        dx: 0,
        dy: Math.sin(t * 2) * 0.6 * k,
        dScale: (0.5 - 0.5 * Math.cos(t * 2)) * 0.03 * k,
        dRotateX: 5 * k + Math.cos(t) * 3 * k,
        dRotateY: Math.sin(t) * 22 * k,
        dRotateZ: Math.sin(t) * -1.8 * k,
      };
    case 'pulse-pop': {
      const beat = Math.pow(0.5 - 0.5 * Math.cos(t * 2), 2);
      return {
        dx: 0,
        dy: beat * -0.9 * k,
        dScale: beat * 0.095 * k - 0.02 * k,
        dRotateX: beat * 3.5 * k,
        dRotateY: Math.sin(t) * 3.5 * k,
        dRotateZ: 0,
      };
    }
    case 'isometric-breathe':
      return {
        dx: Math.sin(t) * 1.1 * k,
        dy: Math.sin(t) * 1.8 * k,
        dScale: (0.5 + 0.5 * Math.sin(t)) * 0.045 * k - 0.02 * k,
        dRotateX: 4 * k + Math.cos(t) * 2.5 * k,
        dRotateY: -4 * k + Math.sin(t) * 3.5 * k,
        dRotateZ: 1.5 * k,
      };
    default:
      return { dx: 0, dy: 0, dScale: 0, dRotateX: 0, dRotateY: 0, dRotateZ: 0 };
  }
}
