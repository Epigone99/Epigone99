import { useEffect, useRef, useState } from 'react';
import { Code2, Eraser, Terminal } from 'lucide-react';
import { C_SOURCES } from '../../data/config';

const GRID = 28;

export function MnistLab() {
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

    const scale = 8;
    ctx.fillStyle = '#060405';
    ctx.fillRect(0, 0, GRID * scale, GRID * scale);

    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const v = pixels[y * GRID + x];
        if (v > 0.01) {
          ctx.fillStyle = `rgba(${Math.round(180 + v * 65)}, ${Math.round(12 + v * 28)}, ${Math.round(
            12 + v * 16
          )}, ${0.25 + v * 0.75})`;
          ctx.fillRect(x * scale, y * scale, scale - 0.5, scale - 0.5);
        } else {
          ctx.fillStyle = 'rgba(185, 14, 14, 0.05)';
          ctx.fillRect(x * scale, y * scale, scale - 1, scale - 1);
        }
      }
    }
  }, [pixels, showCode]);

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
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-red-700/25 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] tracking-[0.2em] text-red-500 uppercase">
              PROJET PERSO IA_BEGINNER // 03
            </span>
            <span className="border border-amber-400/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-300">
              EN COURS · WIP
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-zinc-100 uppercase text-glow">
            M-MNIST // CHIFFRES MANUSCRITS
          </h2>
          <p className="text-xs text-zinc-300/80 max-w-2xl">
            Prochaine étape d&apos;<strong className="text-zinc-100">Ia_Beginner</strong> : reconnaître un chiffre dessiné à la main en C.
            Tu peux déjà dessiner sur la grille 28×28 ou tester en 1 clic le parser CLI déjà codé !
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className={`ep-key flex items-center gap-1.5 px-2.5 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
            showCode ? 'ep-key-active' : 'text-zinc-300/80'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          {showCode ? 'Démo' : 'Code C'}
        </button>
      </div>

      {showCode ? (
        <div className="border border-red-700/30 bg-black/75 p-3 sm:p-4 overflow-x-auto">
          <div className="mb-2 flex items-center justify-between text-[11px] text-red-500/85">
            <span>Ia_Beginner/M-MNIST/parser.c</span>
            <span>CODES RETOUR EPITECH : 0 / 84</span>
          </div>
          <pre className="text-[11px] sm:text-xs leading-relaxed text-zinc-200/90 font-mono">
            <code>{C_SOURCES.mnist}</code>
          </pre>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Left: Clean 28x28 Draw Pad */}
          <div className="lg:col-span-6 flex flex-col items-center border border-red-700/25 bg-black/55 p-3.5">
            <div className="w-full flex items-center justify-between text-[11px] text-red-500 mb-2">
              <span>DESSINE UN CHIFFRE (28×28)</span>
              <button
                type="button"
                onClick={() => setPixels(new Float32Array(GRID * GRID))}
                className="flex items-center gap-1 text-zinc-300 hover:text-zinc-100 cursor-pointer"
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
              className="w-[224px] h-[224px] border border-red-700/50 cursor-crosshair touch-none bg-black"
            />

            <div className="mt-2.5 w-full flex items-center justify-between text-[11px] text-zinc-400">
              <span>Pixels dessinés : {activeCount} / 784</span>
              <span className="text-amber-300/90">Réseau IA : en cours</span>
            </div>
          </div>

          {/* Right: 1-Click CLI Tester */}
          <div className="lg:col-span-6 border border-red-700/25 bg-black/55 p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-[11px] text-red-500 uppercase">
              <Terminal className="w-3.5 h-3.5" />
              <span>TESTER LE PARSER CLI EN 1 CLIC</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runPreset('./m-mnist -h')}
                className="ep-key px-3 py-1.5 text-xs text-zinc-200 cursor-pointer"
              >
                Aide (-h)
              </button>
              <button
                type="button"
                onClick={() => runPreset('./m-mnist')}
                className="ep-key px-3 py-1.5 text-xs text-zinc-200 cursor-pointer"
              >
                Sans option
              </button>
              <button
                type="button"
                onClick={() => runPreset('./m-mnist -z')}
                className="ep-key px-3 py-1.5 text-xs text-zinc-200 cursor-pointer"
              >
                Option invalide (-z)
              </button>
            </div>

            <div className="bg-black/80 border border-red-700/25 p-3 font-mono text-xs space-y-1.5 min-h-[108px]">
              {cliLogs.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.startsWith('$')
                      ? 'text-red-500 font-semibold'
                      : line.includes('84')
                        ? 'text-amber-300/90'
                        : 'text-zinc-200'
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
