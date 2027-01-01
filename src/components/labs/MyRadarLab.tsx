import { useCallback, useEffect, useRef, useState } from 'react';
import { Code2, Eye, Pause, Play, Radar, RotateCcw, SquareDashed } from 'lucide-react';
import { C_SOURCES } from '../../data/config';

const WIN_W = 1920;
const WIN_H = 1080;
const HITBOX_SIZE = 20;
const HITBOX_HALF = 10;
const TOWER_HALF = 20;
const CELL_SHIFT = 5; // 32px cells
const GRID_W = 60;
const GRID_H = 34;
const GRID_CELLS = GRID_W * GRID_H;

const PLANE_WAITING = 0;
const PLANE_FLYING = 1;
const PLANE_LANDED = 2;
const PLANE_CRASHED = 3;

interface Aircraft {
  startX: number;
  startY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  delay: number;
  duration: number;
  state: number;
  inTower: boolean;
  hit: boolean;
}

interface Tower {
  x: number;
  y: number;
  radius: number;
  rSq: number;
}

interface SimState {
  planes: Aircraft[];
  towers: Tower[];
  head: Int32Array;
  next: Int32Array;
  elapsed: number;
  flying: number;
  landed: number;
  crashed: number;
  remaining: number;
}

type PresetId = 'demo' | 'dense' | 'stress';

const PRESETS: Record<PresetId, { label: string; planes: number; towers: number }> = {
  demo: { label: 'Démo (40 avions)', planes: 40, towers: 6 },
  dense: { label: 'Dense (150 avions)', planes: 150, towers: 9 },
  stress: { label: 'Stress O(N) (600 avions)', planes: 600, towers: 12 },
};

const ASSET_BASE = `${import.meta.env.BASE_URL}assets/my_radar/`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

function clampCell(val: number, maxVal: number): number {
  if (val < 0) return 0;
  if (val >= maxVal) return maxVal - 1;
  return val;
}

function buildScenario(preset: PresetId): SimState {
  const { planes: count, towers: towerCount } = PRESETS[preset];
  const towers: Tower[] = [];
  const planes: Aircraft[] = [];

  // Deterministic-feeling spread of control towers across the 1920x1080 map
  const baseTowers: [number, number, number][] = [
    [320, 260, 145],
    [960, 540, 165],
    [1560, 310, 150],
    [480, 790, 140],
    [1380, 810, 155],
    [960, 190, 125],
    [220, 560, 120],
    [1680, 620, 130],
    [710, 390, 115],
    [1220, 420, 115],
    [760, 880, 120],
    [1180, 220, 115],
  ];

  for (let i = 0; i < towerCount; i++) {
    const [x, y, radius] = baseTowers[i % baseTowers.length];
    towers.push({ x, y, radius, rSq: radius * radius });
  }

  for (let i = 0; i < count; i++) {
    const startX = 60 + Math.random() * (WIN_W - 120);
    const startY = 80 + Math.random() * (WIN_H - 160);
    let endX = 60 + Math.random() * (WIN_W - 120);
    let endY = 80 + Math.random() * (WIN_H - 160);
    let dx = endX - startX;
    let dy = endY - startY;
    let dist = Math.hypot(dx, dy);
    if (dist < 220) {
      endX = (startX + WIN_W * 0.5) % (WIN_W - 120) + 60;
      endY = (startY + WIN_H * 0.5) % (WIN_H - 160) + 80;
      dx = endX - startX;
      dy = endY - startY;
      dist = Math.hypot(dx, dy) || 1;
    }
    const speed = 45 + Math.random() * 85;
    const duration = dist / speed;
    const delay = i < Math.min(24, count) ? Math.random() * 1.5 : Math.random() * 14;

    planes.push({
      startX,
      startY,
      x: startX,
      y: startY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      delay,
      duration,
      state: PLANE_WAITING,
      inTower: false,
      hit: false,
    });
  }

  return {
    planes,
    towers,
    head: new Int32Array(GRID_CELLS).fill(-1),
    next: new Int32Array(count).fill(-1),
    elapsed: 0,
    flying: 0,
    landed: 0,
    crashed: 0,
    remaining: count,
  };
}

function isInTower(towers: Tower[], x: number, y: number): boolean {
  for (let i = 0; i < towers.length; i++) {
    const dx = x - towers[i].x;
    const dy = y - towers[i].y;
    if (dx * dx + dy * dy <= towers[i].rSq) return true;
  }
  return false;
}

function stepSimulation(sim: SimState, dt: number) {
  sim.elapsed += dt;
  sim.head.fill(-1);
  let flying = 0;

  for (let i = 0; i < sim.planes.length; i++) {
    const p = sim.planes[i];
    if (p.state === PLANE_LANDED || p.state === PLANE_CRASHED) continue;
    if (p.state === PLANE_WAITING && sim.elapsed < p.delay) continue;

    p.state = PLANE_FLYING;
    const flightT = sim.elapsed - p.delay;
    if (flightT >= p.duration) {
      p.state = PLANE_LANDED;
      sim.landed++;
      sim.remaining--;
      continue;
    }

    p.x = p.startX + p.vx * flightT;
    p.y = p.startY + p.vy * flightT;
    p.inTower = isInTower(sim.towers, p.x, p.y);
    flying++;

    if (!p.inTower) {
      const cx = clampCell(Math.floor(p.x) >> CELL_SHIFT, GRID_W);
      const cy = clampCell(Math.floor(p.y) >> CELL_SHIFT, GRID_H);
      const cell = cy * GRID_W + cx;
      sim.next[i] = sim.head[cell];
      sim.head[cell] = i;
    }
  }

  // Exact O(N) spatial hash grid collision resolution from src/grid_collide.c
  const checkPair = (ai: number, bi: number) => {
    const a = sim.planes[ai];
    const b = sim.planes[bi];
    if (Math.abs(a.x - b.x) < HITBOX_SIZE && Math.abs(a.y - b.y) < HITBOX_SIZE) {
      a.hit = true;
      b.hit = true;
    }
  };

  const collideNeighbor = (headA: number, nx: number, ny: number) => {
    if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H) return;
    const headB = sim.head[ny * GRID_W + nx];
    if (headB === -1) return;
    let a = headA;
    while (a !== -1) {
      let b = headB;
      while (b !== -1) {
        checkPair(a, b);
        b = sim.next[b];
      }
      a = sim.next[a];
    }
  };

  for (let cy = 0; cy < GRID_H; cy++) {
    for (let cx = 0; cx < GRID_W; cx++) {
      const head = sim.head[cy * GRID_W + cx];
      if (head === -1) continue;
      let a = head;
      while (a !== -1) {
        let b = sim.next[a];
        while (b !== -1) {
          checkPair(a, b);
          b = sim.next[b];
        }
        a = sim.next[a];
      }
      collideNeighbor(head, cx + 1, cy);
      collideNeighbor(head, cx - 1, cy + 1);
      collideNeighbor(head, cx, cy + 1);
      collideNeighbor(head, cx + 1, cy + 1);
    }
  }

  for (let i = 0; i < sim.planes.length; i++) {
    if (sim.planes[i].hit) {
      sim.planes[i].state = PLANE_CRASHED;
      sim.planes[i].hit = false;
      sim.crashed++;
      sim.remaining--;
      flying--;
    }
  }

  sim.flying = Math.max(0, flying);
}

interface MyRadarLabProps {
  onQuit: () => void;
}

export function MyRadarLab({ onQuit }: MyRadarLabProps) {
  const [preset, setPreset] = useState<PresetId>('demo');
  const [showSprites, setShowSprites] = useState(true);
  const [showHitboxes, setShowHitboxes] = useState(true);
  const [paused, setPaused] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [stats, setStats] = useState({ elapsed: 0, flying: 0, landed: 0, crashed: 0, remaining: 40 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<SimState>(buildScenario('demo'));
  const showSpritesRef = useRef(showSprites);
  const showHitboxesRef = useRef(showHitboxes);
  const pausedRef = useRef(paused);
  const onQuitRef = useRef(onQuit);

  showSpritesRef.current = showSprites;
  showHitboxesRef.current = showHitboxes;
  pausedRef.current = paused;
  onQuitRef.current = onQuit;

  const resetSim = useCallback((nextPreset: PresetId) => {
    const fresh = buildScenario(nextPreset);
    simRef.current = fresh;
    setStats({
      elapsed: 0,
      flying: 0,
      landed: 0,
      crashed: 0,
      remaining: fresh.remaining,
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (k === 'l') setShowHitboxes((v) => !v);
      else if (k === 's') setShowSprites((v) => !v);
      else if (k === ' ' || k === 'p') {
        e.preventDefault();
        setPaused((v) => !v);
      } else if (e.key === 'Escape') {
        onQuitRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (showCode) return;
    let cancelled = false;
    let rafId = 0;

    const run = async () => {
      const [mapImg, planeImg, towerImg] = await Promise.all([
        loadImage(`${ASSET_BASE}map.png`),
        loadImage(`${ASSET_BASE}plane.png`),
        loadImage(`${ASSET_BASE}tower.png`),
      ]);
      if (cancelled) return;

      let lastTime = performance.now();
      let lastStatsSync = 0;

      const frame = (now: number) => {
        if (cancelled) return;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const sim = simRef.current;
        if (!pausedRef.current && sim.remaining > 0) {
          stepSimulation(sim, dt);
        }

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#09090c';
          ctx.fillRect(0, 0, WIN_W, WIN_H);

          if (mapImg.complete && mapImg.naturalWidth > 0) {
            ctx.drawImage(mapImg, 0, 0, WIN_W, WIN_H);
          }

          // Draw towers (exact init_gfx.c / render.c styling)
          for (let i = 0; i < sim.towers.length; i++) {
            const t = sim.towers[i];
            if (showHitboxesRef.current) {
              ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            if (showSpritesRef.current && towerImg.complete && towerImg.naturalWidth > 0) {
              ctx.drawImage(towerImg, t.x - TOWER_HALF, t.y - TOWER_HALF, 40, 40);
            }
          }

          // Draw active aircrafts
          for (let i = 0; i < sim.planes.length; i++) {
            const p = sim.planes[i];
            if (p.state !== PLANE_FLYING) continue;
            const px = p.x - HITBOX_HALF;
            const py = p.y - HITBOX_HALF;

            if (showSpritesRef.current && planeImg.complete && planeImg.naturalWidth > 0) {
              ctx.drawImage(planeImg, px, py, HITBOX_SIZE, HITBOX_SIZE);
            }
            if (showHitboxesRef.current) {
              ctx.strokeStyle = p.inTower ? 'rgba(56, 189, 248, 0.9)' : 'rgba(74, 222, 128, 0.86)';
              ctx.lineWidth = 1.5;
              ctx.strokeRect(px, py, HITBOX_SIZE, HITBOX_SIZE);
            }
          }

          // Exact top-right CSFML timer HUD
          ctx.fillStyle = 'rgba(9, 9, 12, 0.78)';
          ctx.fillRect(WIN_W - 220, 18, 198, 44);
          ctx.strokeStyle = 'rgba(244, 244, 245, 0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(WIN_W - 220, 18, 198, 44);
          ctx.fillStyle = '#f4f4f5';
          ctx.font = 'bold 26px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`${Math.floor(sim.elapsed)} s`, WIN_W - 36, 49);
          ctx.textAlign = 'left';

          if (sim.remaining === 0) {
            ctx.fillStyle = 'rgba(9, 9, 12, 0.82)';
            ctx.fillRect(WIN_W / 2 - 260, WIN_H / 2 - 58, 520, 116);
            ctx.strokeStyle = 'rgba(244, 244, 245, 0.65)';
            ctx.lineWidth = 2;
            ctx.strokeRect(WIN_W / 2 - 260, WIN_H / 2 - 58, 520, 116);
            ctx.fillStyle = '#f4f4f5';
            ctx.font = 'bold 34px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('SIMULATION TERMINÉE', WIN_W / 2, WIN_H / 2 - 6);
            ctx.fillStyle = '#a1a1aa';
            ctx.font = '20px "JetBrains Mono", monospace';
            ctx.fillText(
              `Arrivés : ${sim.landed} · Collisions : ${sim.crashed}`,
              WIN_W / 2,
              WIN_H / 2 + 32
            );
            ctx.textAlign = 'left';
          }
        }

        if (now - lastStatsSync > 120) {
          lastStatsSync = now;
          setStats({
            elapsed: Math.floor(sim.elapsed),
            flying: sim.flying,
            landed: sim.landed,
            crashed: sim.crashed,
            remaining: sim.remaining,
          });
        }

        rafId = requestAnimationFrame(frame);
      };

      rafId = requestAnimationFrame(frame);
    };

    run();
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [showCode]);

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pk-border pb-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wider pk-fg uppercase text-glow flex items-center gap-2">
            <Radar className="w-5 h-5 pk-accent" />
            MY_RADAR // SIMULATION TRAFIC AÉRIEN
          </h2>
          <span className="pk-chip px-2 py-0.5 text-[10px] pk-muted">
            GRILLE SPATIALE O(N) 60×34 · [L] HITBOXES · [S] SPRITES · [ESPACE] PAUSE
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className={`ep-key flex items-center gap-1.5 px-2.5 py-1 text-xs uppercase tracking-wider cursor-pointer ${
              showCode ? 'ep-key-active pk-fg' : 'pk-muted'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            {showCode ? 'Retour simu' : 'Code C'}
          </button>
        </div>
      </div>

      {showCode ? (
        <div className="pk-surface-code p-3 sm:p-4 overflow-x-auto">
          <div className="mb-2 flex items-center justify-between text-[11px] pk-accent">
            <span>my_radar/src/grid_collide.c &amp; sim_update.c</span>
            <span className="pk-muted">C99 · CSFML · 1920×1080 · O(N) HASH GRID</span>
          </div>
          <pre className="text-[11px] sm:text-xs leading-relaxed pk-fg font-mono">
            <code>{C_SOURCES.myRadar}</code>
          </pre>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Controls + live stats bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pk-surface p-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(PRESETS) as PresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setPreset(id);
                    resetSim(id);
                  }}
                  className={`ep-key px-2.5 py-1 text-[11px] uppercase tracking-wider cursor-pointer ${
                    preset === id ? 'ep-key-active pk-fg font-semibold' : 'pk-muted'
                  }`}
                >
                  {PRESETS[id].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                className="ep-key flex items-center gap-1 px-2.5 py-1 text-[11px] uppercase pk-fg cursor-pointer"
              >
                {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                {paused ? 'Reprendre' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => setShowHitboxes((v) => !v)}
                className={`ep-key flex items-center gap-1 px-2.5 py-1 text-[11px] uppercase cursor-pointer ${
                  showHitboxes ? 'ep-key-active pk-fg' : 'pk-muted'
                }`}
              >
                <SquareDashed className="w-3 h-3" />
                [L] Zones
              </button>
              <button
                type="button"
                onClick={() => setShowSprites((v) => !v)}
                className={`ep-key flex items-center gap-1 px-2.5 py-1 text-[11px] uppercase cursor-pointer ${
                  showSprites ? 'ep-key-active pk-fg' : 'pk-muted'
                }`}
              >
                <Eye className="w-3 h-3" />
                [S] Sprites
              </button>
              <button
                type="button"
                onClick={() => resetSim(preset)}
                className="ep-key flex items-center gap-1 px-2.5 py-1 text-[11px] uppercase pk-muted cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>

          {/* 1920x1080 Radar Simulation Canvas */}
          <div className="relative w-full aspect-video max-h-[540px] mx-auto border pk-border-strong bg-[#09090c] overflow-hidden select-none shadow-[0_0_32px_rgba(0,0,0,0.85)]">
            <canvas ref={canvasRef} width={WIN_W} height={WIN_H} className="w-full h-full block" />
          </div>

          {/* Live Telemetry Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pk-muted px-1">
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span>Temps : <strong className="pk-fg">{stats.elapsed}s</strong></span>
              <span>En vol : <strong className="pk-accent">{stats.flying}</strong></span>
              <span>Arrivés : <strong className="text-emerald-400">{stats.landed}</strong></span>
              <span>Collisions : <strong className="text-red-400">{stats.crashed}</strong></span>
              <span>Restants : <strong className="pk-fg">{stats.remaining}</strong></span>
            </div>
            <span className="text-[11px]">
              Vert = hors tour (collision active) · Bleu = protégé par tour de contrôle
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
