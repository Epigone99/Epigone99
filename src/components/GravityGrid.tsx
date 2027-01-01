import { useEffect, useRef } from 'react';

export type GravityMode = 'ATTRACT' | 'REPEL' | 'OFF';

interface GravityGridProps {
  mode: GravityMode;
  strength?: number;
  accentRgb?: [number, number, number];
  onMouseTelemetry?: (x: number, y: number, active: boolean) => void;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

export function GravityGrid({
  mode,
  strength = 1.15,
  accentRgb = [244, 244, 245],
  onMouseTelemetry,
}: GravityGridProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<GravityMode>(mode);
  const strengthRef = useRef<number>(strength);
  const accentRgbRef = useRef<[number, number, number]>(accentRgb);
  const telemetryRef = useRef(onMouseTelemetry);

  modeRef.current = mode;
  strengthRef.current = strength;
  accentRgbRef.current = accentRgb;
  telemetryRef.current = onMouseTelemetry;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spacing = 42;
    const gravityRadius = 280;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let cols = 0;
    let rows = 0;

    let baseX = new Float32Array(0);
    let baseY = new Float32Array(0);
    let curX = new Float32Array(0);
    let curY = new Float32Array(0);

    const mouse = {
      x: width / 2,
      y: height / 2,
      active: false,
    };

    const ripples: Ripple[] = [];

    const buildGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / spacing) + 3;
      rows = Math.ceil(height / spacing) + 3;
      const total = cols * rows;

      baseX = new Float32Array(total);
      baseY = new Float32Array(total);
      curX = new Float32Array(total);
      curY = new Float32Array(total);

      const offsetX = (width - (cols - 1) * spacing) * 0.5;
      const offsetY = (height - (rows - 1) * spacing) * 0.5;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          baseX[i] = x;
          baseY[i] = y;
          curX[i] = x;
          curY[i] = y;
        }
      }
    };

    buildGrid();

    let lastTelemetry = 0;
    const handlePointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      const now = performance.now();
      if (now - lastTelemetry > 40) {
        lastTelemetry = now;
        telemetryRef.current?.(Math.round(e.clientX), Math.round(e.clientY), true);
      }
    };

    const handlePointerLeave = () => {
      mouse.active = false;
      telemetryRef.current?.(Math.round(mouse.x), Math.round(mouse.y), false);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (modeRef.current === 'OFF') return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 14,
        strength: 28 * strengthRef.current,
      });
      if (ripples.length > 5) ripples.shift();
    };

    window.addEventListener('resize', buildGrid);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].radius += 10 * dt;
        ripples[i].strength *= Math.pow(0.945, dt);
        if (ripples[i].strength < 0.4 || ripples[i].radius > Math.max(width, height) * 1.15) {
          ripples.splice(i, 1);
        }
      }

      const activeMode = modeRef.current;
      const str = strengthRef.current;
      const total = cols * rows;
      const lerpFactor = 1 - Math.pow(1 - 0.17, dt);

      for (let i = 0; i < total; i++) {
        const bx = baseX[i];
        const by = baseY[i];
        let targetX = bx;
        let targetY = by;

        if (activeMode !== 'OFF' && mouse.active) {
          const dx = mouse.x - bx;
          const dy = mouse.y - by;
          const distSq = dx * dx + dy * dy;
          if (distSq < gravityRadius * gravityRadius && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const norm = 1 - dist / gravityRadius;
            const smooth = norm * norm * (3 - 2 * norm);
            const maxPull = Math.min(dist * 0.65, 58 * str);
            const mag = smooth * maxPull;
            const dir = activeMode === 'ATTRACT' ? 1 : -1;
            targetX += (dx / dist) * mag * dir;
            targetY += (dy / dist) * mag * dir;
          }
        }

        for (let r = 0; r < ripples.length; r++) {
          const rip = ripples[r];
          const dx = bx - rip.x;
          const dy = by - rip.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const ringDelta = Math.abs(dist - rip.radius);
          if (ringDelta < 82) {
            const wave = Math.cos((ringDelta / 82) * Math.PI * 0.5) * rip.strength;
            targetX += (dx / dist) * wave;
            targetY += (dy / dist) * wave;
          }
        }

        curX[i] += (targetX - curX[i]) * lerpFactor;
        curY[i] += (targetY - curY[i]) * lerpFactor;
      }

      const [ar, ag, ab] = accentRgbRef.current;

      // Radial wireframe gravity aura under cursor
      if (activeMode !== 'OFF' && mouse.active) {
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 4, mouse.x, mouse.y, gravityRadius);
        grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.14)`);
        grad.addColorStop(0.45, `rgba(${ar}, ${ag}, ${ab}, 0.05)`);
        grad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, gravityRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Base architectural wireframe grid (Project_K 1px precision lines)
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.10)`;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const rowStart = r * cols;
        ctx.moveTo(curX[rowStart], curY[rowStart]);
        for (let c = 1; c < cols; c++) {
          ctx.lineTo(curX[rowStart + c], curY[rowStart + c]);
        }
      }
      for (let c = 0; c < cols; c++) {
        ctx.moveTo(curX[c], curY[c]);
        for (let r = 1; r < rows; r++) {
          ctx.lineTo(curX[r * cols + c], curY[r * cols + c]);
        }
      }
      ctx.stroke();

      // Subtle anchor dots at every 2nd grid intersection
      ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.22)`;
      for (let r = 0; r < rows; r += 2) {
        for (let c = 0; c < cols; c += 2) {
          const i = r * cols + c;
          ctx.fillRect(curX[i] - 1, curY[i] - 1, 2, 2);
        }
      }

      // Highlight bent segments & glowing intersection nodes in active Project_K accent
      if (activeMode !== 'OFF') {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            const dispX = curX[i] - baseX[i];
            const dispY = curY[i] - baseY[i];
            const disp = Math.sqrt(dispX * dispX + dispY * dispY);
            if (disp < 2) continue;

            const intensity = Math.min(disp / 26, 1);

            ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${0.18 + intensity * 0.62})`;
            ctx.lineWidth = 1 + intensity * 0.8;
            ctx.beginPath();
            if (c + 1 < cols) {
              ctx.moveTo(curX[i], curY[i]);
              ctx.lineTo(curX[i + 1], curY[i + 1]);
            }
            if (r + 1 < rows) {
              ctx.moveTo(curX[i], curY[i]);
              ctx.lineTo(curX[i + cols], curY[i + cols]);
            }
            ctx.stroke();

            if (intensity > 0.22) {
              ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${intensity * 0.9})`;
              ctx.fillRect(curX[i] - 1.5, curY[i] - 1.5, 3, 3);
            }
          }
        }
      }

      // Crisp cursor gravity reticle in active Project_K wireframe accent
      if (activeMode !== 'OFF' && mouse.active) {
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.45)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 18, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.72)`;
        ctx.beginPath();
        ctx.moveTo(mouse.x - 26, mouse.y);
        ctx.lineTo(mouse.x - 20, mouse.y);
        ctx.moveTo(mouse.x + 20, mouse.y);
        ctx.lineTo(mouse.x + 26, mouse.y);
        ctx.moveTo(mouse.x, mouse.y - 26);
        ctx.lineTo(mouse.x, mouse.y - 20);
        ctx.moveTo(mouse.x, mouse.y + 20);
        ctx.lineTo(mouse.x, mouse.y + 26);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', buildGrid);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
