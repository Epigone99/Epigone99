import { useCallback, useEffect, useRef, useState } from 'react';
import { Code2, Volume2, VolumeX } from 'lucide-react';
import { C_SOURCES } from '../../data/config';

const WIN_W = 1280;
const WIN_H = 720;
const MAX_DRONES = 12;
const MAX_LIVES = 5;
const HS_KEY = 'epigone_cyber_hunter_hs';

type DroneType = 0 | 1 | 2; // 0 = RECON, 1 = GLITCH, 2 = HEAVY
type GameState = 'MENU' | 'PLAY' | 'GAMEOVER';

interface Drone {
  type: DroneType;
  x: number;
  y: number;
  baseY: number;
  speedX: number;
  wavePhase: number;
  direction: 1 | -1;
  hp: number;
  maxHp: number;
  frame: number;
  animTimer: number;
}

interface Explosion {
  active: boolean;
  x: number;
  y: number;
  frame: number;
  timer: number;
}

const COMBO_MSGS = [
  'KILLING SPREEE!!',
  'UUUUUULTRAAKILLLL!!',
  'MOOONNNSTTERRRKILLL!!',
  'C-C-C CYYYBERPSHYYCHOOO!!',
];

const ASSET_BASE = `${import.meta.env.BASE_URL}assets/my_hunter/`;

const COMBO_SFX = [
  `${ASSET_BASE}audio/killing_spree.ogg`,
  `${ASSET_BASE}audio/ultra.ogg`,
  `${ASSET_BASE}audio/monster.ogg`,
  `${ASSET_BASE}audio/cyberpsycho.ogg`,
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

function inBox(x: number, y: number, bx: number, by: number, bw: number, bh: number): boolean {
  return x >= bx && x <= bx + bw && y >= by && y <= by + bh;
}

interface MyHunterLabProps {
  onQuit: () => void;
}

export function MyHunterLab({ onQuit }: MyHunterLabProps) {
  const [showCode, setShowCode] = useState(false);
  const [muted, setMuted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const onQuitRef = useRef(onQuit);
  onQuitRef.current = onQuit;

  const ensureBgm = useCallback(() => {
    if (!bgmRef.current) {
      const bgm = new Audio(`${ASSET_BASE}audio/bgm.ogg`);
      bgm.loop = true;
      bgm.volume = mutedRef.current ? 0 : 0.24;
      bgmRef.current = bgm;
    }
    bgmRef.current.volume = mutedRef.current ? 0 : 0.24;
    if (bgmRef.current.paused && !mutedRef.current) {
      bgmRef.current.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = muted ? 0 : 0.24;
      if (!muted && bgmRef.current.paused) {
        bgmRef.current.play().catch(() => {});
      }
    }
  }, [muted]);

  useEffect(() => {
    return () => {
      if (bgmRef.current) {
        bgmRef.current.pause();
        bgmRef.current = null;
      }
    };
  }, []);

  const playSfx = useCallback((src: string, volume = 0.5) => {
    if (mutedRef.current) return;
    try {
      const a = new Audio(src);
      a.volume = volume;
      a.play().catch(() => {});
    } catch {
      // Ignore audio errors
    }
  }, []);

  const initialHs = (() => {
    try {
      return Number(localStorage.getItem(HS_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  })();

  const gameRef = useRef({
    state: 'MENU' as GameState,
    score: 0,
    highscore: initialHs,
    kills: 0,
    level: 1,
    activeDrones: 2,
    lives: MAX_LIVES,
    combo: 0,
    sandyCd: 0,
    sandyActive: false,
    sandyTimer: 0,
    pulseTimer: 0,
    newRecord: false,
    bannerMsg: '',
    bannerTimer: 0,
    crossX: WIN_W / 2,
    crossY: WIN_H / 2,
    crossAngle: 0,
    crossFlash: 0,
    drones: [] as Drone[],
    explosions: [] as Explosion[],
  });

  const resetDrone = useCallback((drone: Drone, spawnOffset: number) => {
    const g = gameRef.current;
    const spds = [115, 145, 95];
    const roll = Math.floor(Math.random() * 100);
    const hChance = g.level >= 2 ? Math.min(38, 12 + g.level * 4) : 0;
    const gChance = Math.min(35, 15 + g.level * 4);
    const mult = 1.0 + (g.level - 1) * 0.18 + g.kills * 0.005;

    let type: DroneType = 0;
    if (roll < hChance) type = 2;
    else if (roll < hChance + gChance) type = 1;

    const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    drone.type = type;
    drone.maxHp = type === 2 ? 2 : 1;
    drone.hp = drone.maxHp;
    drone.direction = dir;
    drone.speedX = dir * (spds[type] + Math.random() * 40) * mult;
    drone.x = dir === 1 ? -80 - spawnOffset : WIN_W + 80 + spawnOffset;
    drone.baseY = 110 + Math.random() * 360;
    drone.y = drone.baseY;
    drone.wavePhase = Math.random() * Math.PI * 2;
    drone.frame = 0;
    drone.animTimer = 0;
  }, []);

  const resetSession = useCallback(() => {
    ensureBgm();
    const g = gameRef.current;
    g.score = 0;
    g.kills = 0;
    g.level = 1;
    g.activeDrones = 2;
    g.lives = MAX_LIVES;
    g.combo = 0;
    g.sandyCd = 0;
    g.sandyActive = false;
    g.sandyTimer = 0;
    g.bannerTimer = 0;
    g.bannerMsg = '';
    g.newRecord = false;
    g.state = 'PLAY';

    g.drones = Array.from({ length: MAX_DRONES }, () => ({
      type: 0,
      x: -100,
      y: 200,
      baseY: 200,
      speedX: 120,
      wavePhase: 0,
      direction: 1,
      hp: 1,
      maxHp: 1,
      frame: 0,
      animTimer: 0,
    }));
    g.drones.forEach((d, idx) => resetDrone(d, idx * 220));
    g.explosions = Array.from({ length: 8 }, () => ({
      active: false,
      x: 0,
      y: 0,
      frame: 0,
      timer: 0,
    }));
  }, [ensureBgm, resetDrone]);

  const activateSandevistan = useCallback(() => {
    const g = gameRef.current;
    if (g.state !== 'PLAY' || g.sandyActive || g.sandyCd > 0) return;
    g.sandyActive = true;
    g.sandyTimer = 5.0 + Math.floor(g.combo / 5);
    g.sandyCd = 15;
  }, []);

  const spawnExplosion = useCallback((x: number, y: number) => {
    const g = gameRef.current;
    const slot = g.explosions.find((e) => !e.active);
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.frame = 0;
    slot.timer = 0;
  }, []);

  const handleCanvasClick = useCallback(
    (gx: number, gy: number) => {
      ensureBgm();
      const g = gameRef.current;

      // Exact Menu / Game Over clickable boxes from init_ui.c & events.c
      if (g.state !== 'PLAY') {
        if (inBox(gx, gy, 490, 360, 300, 56)) {
          resetSession();
        } else if (inBox(gx, gy, 490, 440, 300, 56)) {
          onQuitRef.current();
        }
        return;
      }

      // Clicking the Sandevistan box directly also activates it
      if (inBox(gx, gy, 24, 590, 138, 106)) {
        activateSandevistan();
        return;
      }

      // Shot handling matching events.c
      g.crossFlash = 0.12;
      playSfx(`${ASSET_BASE}audio/laser.ogg`, 0.38);

      const pts = [100, 250, 500];
      for (let i = g.activeDrones - 1; i >= 0; i--) {
        const d = g.drones[i];
        const halfW = (d.type === 2 ? 40 : 32) * 1.25;
        const halfH = (d.type === 2 ? 32 : 24) * 1.25;
        if (Math.abs(gx - d.x) <= halfW && Math.abs(gy - d.y) <= halfH) {
          d.hp--;
          if (d.hp > 0) {
            playSfx(`${ASSET_BASE}audio/hit_armor.ogg`, 0.52);
            return;
          }
          spawnExplosion(d.x, d.y);
          playSfx(`${ASSET_BASE}audio/explosion.ogg`, 0.45);
          g.score += pts[d.type];
          g.kills++;
          g.combo++;
          if (g.sandyCd > 0) g.sandyCd--;

          const comboIdx = Math.floor(g.combo / 5) - 1;
          if (g.combo % 5 === 0 && comboIdx >= 0 && comboIdx <= 3) {
            g.bannerMsg = COMBO_MSGS[comboIdx];
            g.bannerTimer = 1.8;
            playSfx(COMBO_SFX[comboIdx], 0.58);
          }

          const nextLevel = 1 + Math.floor(g.kills / 5);
          if (nextLevel !== g.level) {
            const prevActive = g.activeDrones;
            g.level = nextLevel;
            g.activeDrones = Math.min(MAX_DRONES, 1 + g.level);
            for (let k = prevActive; k < g.activeDrones; k++) {
              resetDrone(g.drones[k], (k - prevActive) * 180);
            }
          }

          resetDrone(d, 0);
          return;
        }
      }
      g.combo = 0;
    },
    [activateSandevistan, ensureBgm, playSfx, resetDrone, resetSession, spawnExplosion]
  );

  // Exact keyboard controls matching events.c
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showCode) return;
      if (e.code === 'KeyM') {
        setMuted((m) => !m);
      } else if (gameRef.current.state !== 'PLAY' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        resetSession();
      } else if (gameRef.current.state === 'PLAY' && (e.code === 'KeyS' || e.code === 'Space')) {
        e.preventDefault();
        activateSandevistan();
      } else if (e.code === 'Escape') {
        e.stopImmediatePropagation();
        if (gameRef.current.state === 'PLAY') {
          gameRef.current.state = 'MENU';
        } else {
          onQuitRef.current();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [activateSandevistan, resetSession, showCode]);

  // 1:1 faithful CSFML render loop (render.c + render_hud.c + render_menu.c)
  useEffect(() => {
    if (showCode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    let lastTime = performance.now();

    const loadAll = async () => {
      try {
        if (!document.fonts.check('24px "CyberHunterFont"')) {
          const face = new FontFace(
            'CyberHunterFont',
            `url(${ASSET_BASE}fonts/cyber.ttf) format("truetype")`
          );
          const loaded = await face.load();
          document.fonts.add(loaded);
        }
      } catch {
        // Fallback font if browser delays font load
      }

      const [
        sky,
        far0,
        far1,
        far2,
        near0,
        near1,
        near2,
        recon,
        glitch,
        heavy,
        explosion,
        crosshair,
      ] = await Promise.all([
        loadImage(`${ASSET_BASE}bg/sky.png`),
        loadImage(`${ASSET_BASE}bg/city_far.png`),
        loadImage(`${ASSET_BASE}bg/city_far_2.png`),
        loadImage(`${ASSET_BASE}bg/city_far_3.png`),
        loadImage(`${ASSET_BASE}bg/city_near.png`),
        loadImage(`${ASSET_BASE}bg/city_near_2.png`),
        loadImage(`${ASSET_BASE}bg/city_near_3.png`),
        loadImage(`${ASSET_BASE}sprites/drone_recon.png`),
        loadImage(`${ASSET_BASE}sprites/drone_glitch.png`),
        loadImage(`${ASSET_BASE}sprites/drone_heavy.png`),
        loadImage(`${ASSET_BASE}sprites/explosion.png`),
        loadImage(`${ASSET_BASE}sprites/crosshair.png`),
      ]);

      if (cancelled) return;

      const cityFar = [far0, far1, far2];
      const cityNear = [near0, near1, near2];
      const droneTex = [recon, glitch, heavy];
      const fontName = '"CyberHunterFont", "IBM Plex Mono", monospace';

      const drawText = (text: string, x: number, y: number, size: number, color: string) => {
        ctx.font = `${size}px ${fontName}`;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
      };

      const drawBox = (
        x: number,
        y: number,
        w: number,
        h: number,
        fill: string,
        outline: string,
        thickness: number
      ) => {
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = outline;
        ctx.lineWidth = thickness;
        ctx.strokeRect(x, y, w, h);
      };

      const frame = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const g = gameRef.current;
        g.pulseTimer += dt;
        const worldDt = g.sandyActive ? dt * 0.35 : dt;

        // Crosshair rotation & flash (game.c)
        g.crossAngle = (g.crossAngle + 75 * dt) % 360;
        if (g.crossFlash > 0) g.crossFlash = Math.max(0, g.crossFlash - dt);
        if (g.bannerTimer > 0) g.bannerTimer = Math.max(0, g.bannerTimer - dt);

        // Update play state
        if (g.state === 'PLAY') {
          if (g.sandyActive) {
            g.sandyTimer -= dt;
            if (g.sandyTimer <= 0) {
              g.sandyActive = false;
              g.sandyTimer = 0;
            }
          }

          for (let i = 0; i < g.activeDrones; i++) {
            const d = g.drones[i];
            d.x += d.speedX * worldDt;
            d.wavePhase += (d.type === 1 ? 5.0 : 2.0) * worldDt;
            d.y = d.baseY + Math.sin(d.wavePhase) * (d.type === 1 ? 45.0 : 8.0);
            d.animTimer += worldDt;
            if (d.animTimer >= 0.09) {
              d.animTimer = 0;
              d.frame = (d.frame + 1) % 4;
            }

            const escaped =
              (d.direction === 1 && d.x > WIN_W + 90) ||
              (d.direction === -1 && d.x < -90);
            if (escaped) {
              g.lives--;
              g.combo = 0;
              resetDrone(d, 0);
              if (g.lives <= 0) {
                g.state = 'GAMEOVER';
                if (g.score > g.highscore) {
                  g.highscore = g.score;
                  g.newRecord = true;
                  try {
                    localStorage.setItem(HS_KEY, String(g.highscore));
                  } catch {
                    // Ignore storage error
                  }
                }
              }
            }
          }

          for (const exp of g.explosions) {
            if (!exp.active) continue;
            exp.timer += worldDt;
            if (exp.timer >= 0.055) {
              exp.timer = 0;
              exp.frame++;
              if (exp.frame >= 6) exp.active = false;
            }
          }
        }

        // 1. draw_backgrounds (render.c)
        ctx.fillStyle = 'rgb(8, 6, 22)';
        ctx.fillRect(0, 0, WIN_W, WIN_H);
        const stage = Math.min(2, Math.floor((g.level - 1) / 3));
        if (sky.complete && sky.naturalWidth > 0) ctx.drawImage(sky, 0, 0, WIN_W, WIN_H);
        if (cityFar[stage].complete && cityFar[stage].naturalWidth > 0) {
          ctx.drawImage(cityFar[stage], 0, 0, WIN_W, WIN_H);
        }
        if (cityNear[stage].complete && cityNear[stage].naturalWidth > 0) {
          ctx.drawImage(cityNear[stage], 0, 0, WIN_W, WIN_H);
        }

        // 2. render_play_world OR draw_overlay
        if (g.state === 'PLAY') {
          for (let i = 0; i < g.activeDrones; i++) {
            const d = g.drones[i];
            const tex = droneTex[d.type];
            if (!tex.complete || tex.naturalWidth === 0) continue;
            const fw = d.type === 2 ? 80 : 64;
            const fh = d.type === 2 ? 64 : 48;
            const row = d.type === 2 && d.hp < d.maxHp ? 1 : 0;

            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.scale(d.direction * 1.25, 1.25);
            ctx.drawImage(tex, d.frame * fw, row * fh, fw, fh, -fw / 2, -fh / 2, fw, fh);
            ctx.restore();
          }

          for (const exp of g.explosions) {
            if (!exp.active || !explosion.complete || explosion.naturalWidth === 0) continue;
            ctx.drawImage(explosion, exp.frame * 64, 0, 64, 64, exp.x - 32, exp.y - 32, 64, 64);
          }

          // Sandevistan flashing screen overlay (render.c lines 37-48)
          if (g.sandyActive) {
            ctx.fillStyle =
              Math.sin(g.pulseTimer * 10.0) > 0
                ? 'rgba(0, 235, 255, 0.215)'
                : 'rgba(210, 40, 255, 0.215)';
            ctx.fillRect(0, 0, WIN_W, WIN_H);
          }

          // draw_sandy_box (render_hud.c lines 10-62)
          const ready = !g.sandyActive && g.sandyCd === 0;
          let fg = 'rgba(95, 100, 120, 0.78)';
          if (g.sandyActive) fg = 'rgb(255, 50, 175)';
          else if (ready) {
            fg = Math.sin(g.pulseTimer * 7.0) > 0 ? 'rgb(0, 255, 230)' : 'rgb(255, 220, 60)';
          }
          let bg = 'rgba(14, 14, 24, 0.76)';
          if (g.sandyActive) bg = 'rgba(60, 12, 52, 0.94)';
          else if (ready) bg = 'rgba(0, 70, 95, 0.94)';

          drawBox(24, 590, 138, 106, bg, fg, ready || g.sandyActive ? 3.5 : 1.5);
          drawText('[S]', 70, 598, 24, fg);
          drawText('SANDEVISTAN', 34, 634, 16, fg);
          const statText = ready
            ? 'READY'
            : g.sandyActive
              ? `ACTIVE ${Math.floor(g.sandyTimer) + 1}`
              : `CD: ${g.sandyCd}`;
          drawText(statText, 54, 662, 17, ready ? 'rgb(80, 255, 160)' : fg);
        } else {
          // draw_overlay (render_menu.c)
          const isOver = g.state === 'GAMEOVER';
          const lbl = isOver
            ? g.newRecord
              ? 'NEW RECORD: '
              : 'FINAL SCORE: '
            : 'HIGHSCORE: ';
          const scoreBuf = `${lbl}${isOver ? g.score : g.highscore}`;

          drawText(
            isOver ? 'GAME OVER' : 'CYBER HUNTER - 2077',
            isOver ? 500 : 340,
            150,
            44,
            'rgb(0, 245, 255)'
          );
          drawText(scoreBuf, 490, 235, 24, 'rgb(255, 210, 50)');

          // Hover highlight subtly respects original cyan/pink boxes
          const hoverPlay = inBox(g.crossX, g.crossY, 490, 360, 300, 56);
          const hoverQuit = inBox(g.crossX, g.crossY, 490, 440, 300, 56);

          drawBox(
            490,
            360,
            300,
            56,
            hoverPlay ? 'rgba(0, 65, 88, 0.92)' : 'rgba(12, 10, 32, 0.88)',
            'rgb(0, 245, 255)',
            hoverPlay ? 3 : 2
          );
          drawBox(
            490,
            440,
            300,
            56,
            hoverQuit ? 'rgba(68, 12, 52, 0.92)' : 'rgba(12, 10, 32, 0.88)',
            'rgb(255, 40, 175)',
            hoverQuit ? 3 : 2
          );

          drawText(isOver ? 'RETRY' : 'PLAY', 600, 372, 24, 'rgb(0, 245, 255)');
          drawText('QUIT', 605, 452, 24, 'rgb(255, 40, 175)');
        }

        // 3. draw_hud — Exact top 56px CSFML stats bar (render.c + render_hud.c)
        ctx.fillStyle =
          g.sandyActive && g.state === 'PLAY'
            ? 'rgba(0, 48, 72, 0.88)'
            : 'rgba(12, 10, 32, 0.86)';
        ctx.fillRect(0, 0, WIN_W, 56);

        drawText(`SCORE: ${g.score}`, 24, 14, 24, 'rgb(0, 245, 255)');
        drawText(`LEVEL: ${g.level}`, 300, 14, 24, 'rgb(255, 210, 50)');
        drawText(`LIVES: ${g.lives}`, 540, 14, 24, 'rgb(255, 40, 175)');
        drawText(`BEST: ${g.highscore}`, 760, 14, 24, 'rgb(190, 200, 255)');
        if (g.combo >= 2) {
          drawText(`COMBO x${g.combo}`, 1020, 14, 24, 'rgb(0, 255, 170)');
        }

        // 4. draw_banner (render.c lines 52-66)
        if (g.state === 'PLAY' && g.bannerTimer > 0 && g.bannerMsg) {
          drawText(g.bannerMsg, 330, 84, 38, 'rgb(255, 50, 140)');
        } else if (g.state === 'PLAY' && g.sandyActive) {
          drawText('[SLOW-MO]', 575, 68, 24, 'rgb(0, 245, 255)');
        }

        // 5. Rotating crosshair drawn on top of EVERYTHING (render.c line 83)
        if (crosshair.complete && crosshair.naturalWidth > 0) {
          const sx = g.crossFlash > 0 ? 64 : 0;
          ctx.save();
          ctx.translate(g.crossX, g.crossY);
          ctx.rotate((g.crossAngle * Math.PI) / 180);
          ctx.drawImage(crosshair, sx, 0, 64, 64, -32, -32, 64, 64);
          ctx.restore();
        }

        rafId = requestAnimationFrame(frame);
      };

      rafId = requestAnimationFrame(frame);
    };

    loadAll();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [resetDrone, showCode]);

  const mapPointerToGame = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const gx = ((e.clientX - rect.left) / rect.width) * WIN_W;
    const gy = ((e.clientY - rect.top) / rect.height) * WIN_H;
    return { gx, gy };
  };

  return (
    <div className="space-y-3">
      {/* Minimal external header so the real 1280x720 CSFML game shines untouched */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-700/25 pb-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wider text-zinc-100 uppercase text-glow">
            MY_HUNTER // CYBER HUNTER - 2077
          </h2>
          <span className="border border-red-700/40 bg-red-700/10 px-2 py-0.5 text-[10px] text-zinc-300">
            RENDU FIDÈLE CSFML · [S / ESPACE] SANDEVISTAN · [M] MUET · [ESC] MENU
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="ep-key flex items-center gap-1.5 px-2.5 py-1 text-xs uppercase tracking-wider text-zinc-300 cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-zinc-500" /> : <Volume2 className="w-3.5 h-3.5 text-red-500" />}
            {muted ? 'Muet' : 'Audio'}
          </button>
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className={`ep-key flex items-center gap-1.5 px-2.5 py-1 text-xs uppercase tracking-wider cursor-pointer ${
              showCode ? 'ep-key-active' : 'text-zinc-300/80'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            {showCode ? 'Retour au jeu' : 'Code C'}
          </button>
        </div>
      </div>

      {showCode ? (
        <div className="border border-red-700/30 bg-black/75 p-3 sm:p-4 overflow-x-auto">
          <div className="mb-2 flex items-center justify-between text-[11px] text-red-500/85">
            <span>my_hunter/src/drones.c & game.c</span>
            <span>C99 · CSFML · 1280×720</span>
          </div>
          <pre className="text-[11px] sm:text-xs leading-relaxed text-zinc-200/90 font-mono">
            <code>{C_SOURCES.myHunter}</code>
          </pre>
        </div>
      ) : (
        <div className="relative w-full aspect-video max-h-[580px] mx-auto border border-red-700/45 bg-[#080616] overflow-hidden select-none shadow-[0_0_32px_rgba(0,0,0,0.85)]">
          <canvas
            ref={canvasRef}
            width={WIN_W}
            height={WIN_H}
            onPointerMove={(e) => {
              const { gx, gy } = mapPointerToGame(e);
              gameRef.current.crossX = gx;
              gameRef.current.crossY = gy;
            }}
            onPointerDown={(e) => {
              const { gx, gy } = mapPointerToGame(e);
              gameRef.current.crossX = gx;
              gameRef.current.crossY = gy;
              handleCanvasClick(gx, gy);
            }}
            className="w-full h-full block cursor-none"
          />
        </div>
      )}
    </div>
  );
}
