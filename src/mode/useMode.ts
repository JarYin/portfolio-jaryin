import { useState } from 'react';
import { resolveMode, type Mode } from './resolveMode.ts';

const storageKey = 'portfolio-mode';

/** three.js ต้องใช้ WebGL 2 */
function detect3D() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function readStored() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function initialState() {
  const canRender3D = detect3D();
  const mode = resolveMode({
    canRender3D,
    prefersReducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    stored: readStored(),
  });
  return { canRender3D, mode };
}

export function useMode() {
  const [state, setState] = useState(initialState);

  /** คนดูเลือกโหมดเอง จึงจำค่าไว้ */
  const chooseMode = (mode: Mode) => {
    try {
      localStorage.setItem(storageKey, mode);
    } catch {
      // จำค่าไม่ได้ก็ยังสลับโหมดได้
    }
    setState((current) => ({ ...current, mode }));
  };

  /** โลก 3D ใช้ไม่ได้ในรอบนี้ (โหลดไม่สำเร็จหรือการแสดงผลล้ม): กลับไปโหมดอ่านเร็วโดยไม่จำค่า */
  const disable3D = () => setState({ canRender3D: false, mode: 'quick' });

  return { ...state, chooseMode, disable3D };
}
