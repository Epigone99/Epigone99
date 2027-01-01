import { useEffect, useRef, useState } from 'react';
import { Code2, Eraser, Terminal } from 'lucide-react';
import { C_SOURCES } from '../../data/config';

const GRID = 28;

interface MnistLabProps {
  accentRgb?: [number, number, number];
}

export function MnistLab({ accentRgb = [244, 244, 245] }: MnistLabProps) {
  const [pixels, setPixels] = useState<Float32Array>(() => new Float32Array(GRID * GRID));
  const [isDrawing, setIsDrawing] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [cliLogs, setCliLogs] = useState<string[]>([
    '$ ./m-mnist -h',
    'this is the help text',
    '→ Code retour Epitech : 0 (SUCCESS)',
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const [ar, ag, ab] = accentRgb;
    const scale = 8;
    ctx.fillStyle = '#09090c';
    ctx.fillRect(0, 0, GRID * scale, GRID * scale);

    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const v = pixels[y * GRID + x];
        if (v > 0.01) {
          ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${0.22 + v * 0.78})`;
          ctx.fillRect(x * scale, y * scale, scale - 0.5, scale - 0.5);
        } else {
          ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.04)`;
          ctx.fillRect(x * scale, y * scale, scale - 1, scale - 1);
        }
      }
    }
  }, [pixels, showCode, accentRgb]);

  const paintAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const gx = Math.floor(((e.clientX - rect.left) / rect.width) * GRID);
    const gy = Math.floor(((e.clientY - rect.top) / rect.height) * GRID);

    setPixels((prev) => {
      const next = new Float32Array(prev);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = gx + dx;
          const y = gy + dy;
          if (x >= 0 && x < GRID && y >= 0 && y < GRID) {
            const boost = dx === 0 && dy === 0 ? 1 : 0.48;
            next[y * GRID + x] = Math.min(1, next[y * GRID + x] + boost);
          }
        }
      }
      return next;
    });
  };

  const runPreset = (cmd: string) => {
    if (cmd === './m-mnist -h') {
      setCliLogs(['$ ./m-mnist -h', 'this is the help text', '→ Code retour Epitech : 0 (SUCCESS)']);
    } else if (cmd === './m-mnist') {
      setCliLogs(['$ ./m-mnist', 'this is the help text', '→ Code retour Epitech : 84 (FAILURE : argument manquant)']);
    } else {
      setCliLogs([
        '$ ./m-mnist -z',
        "invalid options : '-h' for help",
        '→ Code retour Epitech : 84 (FAILURE : option inconnue)',
      ]);
    }
  };

  let activeCount = 0;
  for (let i = 0; i < pixels.length; i++) {
    if (pixels[i] > 0.1) activeCount++;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pk-border pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] tracking-[0.2em] pk-muted uppercase">
              PROJET PERSO IA_BEGINNER // 03
            </span>
            <span className="pk-chip px-1.5 py-0.5 text-[10px] pk-muted">
              EN COURS · WIP
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider pk-fg uppercase text-glow">
            M-MNIST // CHIFFRES MANUSCRITS
          </h2>
          <p className="text-xs pk-muted max-w-2xl">
            Module en cours : grille 28×28 et parser d&apos;options CLI (codes retour 0 / 84).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className={`ep-key flex items-center gap-1.5 px-2.5 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
            showCode ? 'ep-key-active pk-fg' : 'pk-muted'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          {showCode ? 'Démo' : 'Code C'}
        </button>
      </div>

      {showCode ? (
        <div className="pk-surface-code p-3 sm:p-4 overflow-x-auto">
          <div className="mb-2 flex items-center justify-between text-[11px] pk-accent">
            <span>Ia_Beginner/M-MNIST/parser.c</span>
            <span className="pk-muted">CODES RETOUR EPITECH : 0 / 84</span>
          </div>
          <pre className="text-[11px] sm:text-xs leading-relaxed pk-fg font-mono">
            <code>{C_SOURCES.mnist}</code>
          </pre>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Left: Clean 28x28 Draw Pad */}
          <div className="lg:col-span-6 flex flex-col items-center pk-surface p-3.5">
            <div className="w-full flex items-center justify-between text-[11px] pk-accent mb-2">
              <span>DESSINE UN CHIFFRE (28×28)</span>
              <button
                type="button"
                onClick={() => setPixels(new Float32Array(GRID * GRID))}
                className="flex items-center gap-1 pk-muted pk-hover-accent cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                Effacer
              </button>
            </div>

            <canvas
              ref={canvasRef}
              width={224}
              height={224}
              onPointerDown={(e) => {
                setIsDrawing(true);
                paintAt(e);
              }}
              onPointerMove={(e) => {
                if (isDrawing) paintAt(e);
              }}
              onPointerUp={() => setIsDrawing(false)}
              onPointerLeave={() => setIsDrawing(false)}
              className="w-[224px] h-[224px] border pk-border-strong cursor-crosshair touch-none bg-[#09090c]"
            />

            <div className="mt-2.5 w-full flex items-center justify-between text-[11px] pk-muted">
              <span>Pixels dessinés : {activeCount} / 784</span>
              <span className="pk-accent">Réseau IA : en cours</span>
            </div>
          </div>

          {/* Right: 1-Click CLI Tester */}
          <div className="lg:col-span-6 pk-surface p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-[11px] pk-accent uppercase">
              <Terminal className="w-3.5 h-3.5" />
              <span>PARSER CLI</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runPreset('./m-mnist -h')}
                className="ep-key px-3 py-1.5 text-xs pk-fg cursor-pointer"
              >
                Aide (-h)
              </button>
              <button
                type="button"
                onClick={() => runPreset('./m-mnist')}
                className="ep-key px-3 py-1.5 text-xs pk-fg cursor-pointer"
              >
                Sans option
              </button>
              <button
                type="button"
                onClick={() => runPreset('./m-mnist -z')}
                className="ep-key px-3 py-1.5 text-xs pk-fg cursor-pointer"
              >
                Option invalide (-z)
              </button>
            </div>

            <div className="pk-surface-code p-3 font-mono text-xs space-y-1.5 min-h-[108px]">
              {cliLogs.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.startsWith('$')
                      ? 'pk-accent font-semibold'
                      : line.includes('84')
                        ? 'text-red-400'
                        : 'pk-muted'
                  }
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
