import { useCallback, useEffect, useRef, useState } from 'react';
import { Code2, Play, RotateCcw, SlidersHorizontal, Square, Terminal } from 'lucide-react';
import {
  generateCircleDataset,
  NeuralNetEngine,
  type CirclePoint,
  type EngineBackend,
} from '../../engines/iaEngine';
import { C_SOURCES } from '../../data/config';

interface CircleLabProps {
  backend: EngineBackend;
  accentRgb?: [number, number, number];
}

export function CircleLab({ backend, accentRgb = [244, 244, 245] }: CircleLabProps) {
  const netRef = useRef<NeuralNetEngine | null>(null);
  if (!netRef.current) {
    netRef.current = new NeuralNetEngine(1, 16);
  }

  const [trainSet] = useState<CirclePoint[]>(() => generateCircleDataset(200, 0.7));
  const [testSet] = useState<CirclePoint[]>(() => generateCircleDataset(100, 0.7));
  const [hiddenSize, setHiddenSize] = useState(16);
  const [lr, setLr] = useState(0.1);
  const [epoch, setEpoch] = useState(0);
  const [accuracy, setAccuracy] = useState<number>(0);
  const [isTraining, setIsTraining] = useState(false);
  const [viewMode, setViewMode] = useState<'HEATMAP' | 'ASCII'>('HEATMAP');
  const [showOptions, setShowOptions] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [probe, setProbe] = useState<{ x: number; y: number; pred: number }>({
    x: 0,
    y: 0,
    pred: 0.5,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const epochRef = useRef(0);

  const stopTraining = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsTraining(false);
  }, []);

  const evaluateAccuracy = useCallback(() => {
    const net = netRef.current!;
    let ok = 0;
    for (const pt of testSet) {
      const pred = net.forward(pt.x, pt.y);
      if ((pred > 0.5) === (pt.label > 0.5)) ok++;
    }
    setAccuracy(ok);
  }, [testSet]);

  const drawHeatmap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const net = netRef.current!;
    const size = 252;
    const cells = 36;
    const cellSize = size / cells;

    ctx.clearRect(0, 0, size, size);

    const [ar, ag, ab] = accentRgb;

    for (let gy = 0; gy < cells; gy++) {
      const ny = 1.0 - ((gy + 0.5) / cells) * 2.0;
      for (let gx = 0; gx < cells; gx++) {
        const nx = -1.0 + ((gx + 0.5) / cells) * 2.0;
        const p = net.forward(nx, ny);
        const alpha = Math.pow(p, 1.45) * 0.78;
        ctx.fillStyle =
          p > 0.5
            ? `rgba(${ar}, ${ag}, ${ab}, ${Math.max(0.16, alpha)})`
            : `rgba(14, 15, 20, ${0.55 + (1 - p) * 0.40})`;
        ctx.fillRect(gx * cellSize, gy * cellSize, cellSize + 0.5, cellSize + 0.5);
      }
    }

    // Subtle axes
    ctx.strokeStyle = 'rgba(212, 212, 216, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    // True reference circle r = 0.7
    ctx.strokeStyle = 'rgba(244, 244, 245, 0.85)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, (0.7 / 2) * size, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active hover probe
    const probeX = ((probe.x + 1) * 0.5) * size;
    const probeY = ((1 - probe.y) * 0.5) * size;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(probeX, probeY, 6, 0, Math.PI * 2);
    ctx.stroke();
  }, [probe.x, probe.y, accentRgb]);

  useEffect(() => {
    evaluateAccuracy();
    drawHeatmap();
  }, [evaluateAccuracy, drawHeatmap, viewMode, epoch, showCode]);

  useEffect(() => () => stopTraining(), [stopTraining]);

  const runBatch = (epochsToRun: number) => {
    const net = netRef.current!;
    for (let e = 0; e < epochsToRun; e++) {
      for (let i = 0; i < trainSet.length; i++) {
        net.train(trainSet[i].x, trainSet[i].y, trainSet[i].label, lr);
      }
    }
    epochRef.current += epochsToRun;
    setEpoch(epochRef.current);
    setProbe((p) => ({ ...p, pred: net.forward(p.x, p.y) }));
    evaluateAccuracy();
    drawHeatmap();
  };

  const handleTrainToggle = () => {
    if (isTraining) {
      stopTraining();
      return;
    }
    setIsTraining(true);
    const targetEnd = epochRef.current + 1800;

    const step = () => {
      runBatch(30);
      if (epochRef.current < targetEnd) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        stopTraining();
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const resetNet = (newHidden = hiddenSize) => {
    stopTraining();
    netRef.current!.reset(newHidden);
    epochRef.current = 0;
    setEpoch(0);
    setProbe((p) => ({ ...p, pred: netRef.current!.forward(p.x, p.y) }));
    evaluateAccuracy();
    drawHeatmap();
  };

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    const cx = Math.max(-1, Math.min(1, nx));
    const cy = Math.max(-1, Math.min(1, ny));
    setProbe({ x: cx, y: cy, pred: netRef.current!.forward(cx, cy) });
  };

  const asciiMap = (() => {
    if (viewMode !== 'ASCII') return '';
    const net = netRef.current!;
    const lines: string[] = [];
    for (let y = 1.0; y >= -1.05; y -= 0.1) {
      let row = '';
      for (let x = -1.0; x <= 1.05; x += 0.1) {
        row += net.forward(x, y) > 0.6 ? '# ' : '. ';
      }
      lines.push(row);
    }
    return lines.join('\n');
  })();

  const trueInside = Math.sqrt(probe.x * probe.x + probe.y * probe.y) < 0.7;
  const predInside = probe.pred > 0.5;
  const confidence = Math.round((predInside ? probe.pred : 1 - probe.pred) * 100);
  const probeCorrect = predInside === trueInside;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pk-border pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] tracking-[0.2em] pk-muted uppercase">
              PROJET PERSO IA_BEGINNER // 02
            </span>
            <span className="pk-badge px-1.5 py-0.5 text-[10px]">
              {backend}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider pk-fg uppercase text-glow">
            CIRCLE // RECONNAISSANCE DE FORME 2D
          </h2>
          <p className="text-xs pk-muted max-w-2xl">
            Classification de points 2D par rapport au cercle <strong className="pk-fg">x² + y² &lt; 0.7²</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'HEATMAP' ? 'ASCII' : 'HEATMAP'))}
            className="ep-key flex items-center gap-1.5 px-2.5 py-1.5 text-xs uppercase tracking-wider pk-fg cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5 pk-accent" />
            {viewMode === 'HEATMAP' ? 'Vue Terminal (#)' : 'Vue Visuelle'}
          </button>
          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            className={`ep-key flex items-center gap-1.5 px-2.5 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
              showOptions ? 'ep-key-active pk-fg' : 'pk-muted'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Options
          </button>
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
      </div>

      {showCode ? (
        <div className="pk-surface-code p-3 sm:p-4 overflow-x-auto">
          <div className="mb-2 flex items-center justify-between text-[11px] pk-accent">
            <span>Ia_Beginner/CIRCLE/main.c + training.c</span>
            <span className="pk-muted">200 POINTS TRAIN · 100 POINTS TEST</span>
          </div>
          <pre className="text-[11px] sm:text-xs leading-relaxed pk-fg font-mono">
            <code>{C_SOURCES.circle}</code>
          </pre>
        </div>
      ) : (
        <div className="space-y-4">
          {showOptions && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pk-surface p-3">
              <label className="space-y-1 text-[11px] pk-muted">
                <div className="flex justify-between">
                  <span>Neurones cachés</span>
                  <span className="pk-accent font-semibold">{hiddenSize}</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={32}
                  step={2}
                  value={hiddenSize}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setHiddenSize(val);
                    resetNet(val);
                  }}
                  className="ep-slider w-full"
                />
              </label>
              <label className="space-y-1 text-[11px] pk-muted">
                <div className="flex justify-between">
                  <span>Vitesse d&apos;apprentissage (lr)</span>
                  <span className="pk-accent font-semibold">{lr.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.02}
                  max={0.4}
                  step={0.02}
                  value={lr}
                  onChange={(e) => setLr(Number(e.target.value))}
                  className="ep-slider w-full"
                />
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Left: Interactive visual map */}
            <div className="lg:col-span-6 flex flex-col items-center pk-surface p-3.5">
              <div className="w-full flex items-center justify-between text-[11px] pk-accent mb-2">
                <span>{viewMode === 'HEATMAP' ? 'SURVOLE LE CARRÉ POUR TESTER' : 'RENDU TERMINAL C (# / .)'}</span>
                <span className="pk-fg font-semibold">Précision : {accuracy}%</span>
              </div>

              {viewMode === 'HEATMAP' ? (
                <canvas
                  ref={canvasRef}
                  width={252}
                  height={252}
                  onPointerMove={handleCanvasPointer}
                  onPointerDown={handleCanvasPointer}
                  className="w-[252px] h-[252px] border pk-border-strong cursor-crosshair bg-[#09090c]"
                />
              ) : (
                <pre className="w-[252px] h-[252px] overflow-hidden border pk-border-strong bg-[#09090c] p-2 text-[9px] leading-[1.15] pk-accent font-mono flex items-center justify-center select-text">
                  {asciiMap}
                </pre>
              )}

              <div className="mt-2 text-[10px] pk-muted text-center">
                Zone active = ce que l&apos;IA pense être dans le cercle · Pointillé = vrai cercle
              </div>
            </div>

            {/* Right: Simple controls + clear hover verdict */}
            <div className="lg:col-span-6 space-y-3">
              <div className="pk-surface p-4 space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleTrainToggle}
                    className="ep-key ep-key-active flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {isTraining ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {isTraining ? 'Arrêter' : epoch === 0 ? "Entraîner l'IA" : 'Entraîner plus'}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetNet()}
                    className="ep-key flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-wider pk-muted cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Réinitialiser
                  </button>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="pk-muted">Précision sur 100 points test</span>
                    <strong className="pk-fg">{accuracy}%</strong>
                  </div>
                  <div className="h-2 w-full bg-[#09090c] border pk-border overflow-hidden">
                    <div
                      className="h-full transition-all duration-150"
                      style={{ width: `${accuracy}%`, backgroundColor: 'var(--pk-accent)' }}
                    />
                  </div>
                </div>
              </div>

              {/* Simple human-readable hover verdict */}
              <div className="pk-surface p-4 space-y-2">
                <div className="text-[11px] uppercase tracking-wider pk-accent">
                  PRÉDICTION AU POINT SURVOLÉ
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-2xl font-bold tracking-wider pk-fg">
                    {predInside ? 'DANS LE CERCLE' : 'HORS DU CERCLE'}
                  </span>
                  <span className="text-sm font-semibold pk-accent">{confidence}% sûr</span>
                </div>
                <div className="flex items-center justify-between text-xs border-t pk-border-subtle pt-2">
                  <span className="pk-muted">
                    Position : ({probe.x.toFixed(2)}, {probe.y.toFixed(2)})
                  </span>
                  <span className={probeCorrect ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                    {probeCorrect ? '✓ Bonne réponse' : '✗ Erreur'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
