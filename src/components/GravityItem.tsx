import { useEffect, useRef, type ReactNode } from 'react';
import type { GravityMode } from './GravityGrid';

interface GravityItemProps {
  children: ReactNode;
  mode: GravityMode;
  /** Influence radius in px for the crimson proximity glow (element stays stationary for effortless clicking) */
  radius?: number;
  className?: string;
}

interface Entry {
  el: HTMLElement;
  mode: GravityMode;
  radius: number;
  glow: number;
}

const pointer = { x: -9999, y: -9999, active: false };
const entries = new Set<Entry>();
let loopId: number | null = null;
let listenersBound = false;

function bindListeners() {
  if (listenersBound) return;
  listenersBound = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    },
    { passive: true }
  );
  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
}

function tick() {
  for (const item of entries) {
    let targetGlow = 0;

    if (item.mode !== 'OFF' && pointer.active) {
      const rect = item.el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = pointer.x - cx;
      const dy = pointer.y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < item.radius) {
        const norm = 1 - dist / item.radius;
        targetGlow = norm * norm * (3 - 2 * norm);
      }
    }

    item.glow += (targetGlow - item.glow) * 0.2;

    if (item.glow < 0.01 && targetGlow === 0) {
      if (item.el.style.getPropertyValue('--grav-glow') !== '0') {
        item.el.style.setProperty('--grav-glow', '0');
      }
    } else {
      item.el.style.setProperty('--grav-glow', item.glow.toFixed(3));
    }
  }

  if (entries.size > 0) {
    loopId = requestAnimationFrame(tick);
  } else {
    loopId = null;
  }
}

export function GravityItem({
  children,
  mode,
  radius = 280,
  className = '',
}: GravityItemProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const entryRef = useRef<Entry | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    bindListeners();

    const entry: Entry = {
      el,
      mode,
      radius,
      glow: 0,
    };
    entryRef.current = entry;
    entries.add(entry);

    if (loopId === null) {
      loopId = requestAnimationFrame(tick);
    }

    return () => {
      entries.delete(entry);
      el.style.removeProperty('--grav-glow');
      if (entries.size === 0 && loopId !== null) {
        cancelAnimationFrame(loopId);
        loopId = null;
      }
    };
  }, []);

  useEffect(() => {
    if (entryRef.current) {
      entryRef.current.mode = mode;
      entryRef.current.radius = radius;
    }
  }, [mode, radius]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
