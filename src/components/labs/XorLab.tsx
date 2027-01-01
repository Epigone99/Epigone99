import { useCallback, useEffect, useRef, useState } from 'react';
import { Code2, Play, RotateCcw, SlidersHorizontal, Square } from 'lucide-react';
import { NeuralNetEngine, type EngineBackend } from '../../engines/iaEngine';
import { C_SOURCES } from '../../data/config';

const XOR_CASES: [number, number, number][] = [
  [0, 0, 0],
  [0, 1, 1],
  [1, 0, 1],
  [1, 1, 0],
];

interface XorLabProps {
  backend: EngineBackend;
}

export function XorLab({ backend }: XorLabProps) {
  const netRef = useRef<NeuralNetEngine | null>(null);
  if (!netRef.current) {
    netRef.current = new NeuralNetEngine(0, 16);
  }

  const [hiddenSize, setHiddenSize] = useState(16);
  const [lr, setLr] = useState(0.5);
  const [epoch, setEpoch] = useState(0);
  const [isTraining, setIsTraining] = useState(false);
  const [inputA, setInputA] = useState(0);
  const [inputB, setInputB] = useState(1);
  const [showOptions, setShowOptions] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [, forceTick] = useState(0);

  const rafRef = useRef<number | null>(null);
  const epochRef = useRef(0);

  const stopTraining = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsTraining(false);
  }, []);

  useEffect(() => () => stopTraining(), [stopTraining]);

  const resetNet = (newHidden = hiddenSize) => {
    stopTraining();
    netRef.current!.reset(newHidden);
    epochRef.current = 0;
    setEpoch(0);
    forceTick((n) => n + 1);
  };

  const handleTrainToggle = () => {
    if (isTraining) {
      stopTraining();
      return;
    }
    setIsTraining(true);
    const targetEnd = epochRef.current + 6000;

    const step = () => {
      const net = netRef.current!;
      const batch = 250;
      let lastLoss = 0;
      for (let i = 0; i < batch; i++) {
        let loss = 0;
        for (const [x0, x1, target] of XOR_CASES) {
          loss += net.train(x0, x1, target, lr);
        }
        lastLoss = loss / 4;
      }
      epochRef.current += batch;
      setEpoch(epochRef.current);
      forceTick((n) => n + 1);

      if (epochRef.current < targetEnd && lastLoss > 0.001) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        stopTraining();
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const net = netRef.current!;
  const results = XOR_CASES.map(([x0, x1, target]) => {
    const pred = net.forward(x0, x1);
    const out = pred >= 0.5 ? 1 : 0;
    return { x0, x1, target, pred, out, ok: out === target };
  });

  const correctCount = results.filter((r) => r.ok).length;
  const activePred = net.forward(inputA, inputB);
  const activeOut = activePred >= 0.5 ? 1 : 0;
  const activeTarget = inputA ^ inputB;
  const activeOk = activeOut === activeTarget;
  const confidence = Math.round((activeOut === 1 ? activePred : 1 - activePred) * 100);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pk-border pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] tracking-[0.2em] pk-muted uppercase">
              PROJET PERSO IA_BEGINNER // 01
            </span>
            <span className="pk-badge px-1.5 py-0.5 text-[10px]">
              {backend}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider pk-fg uppercase text-glow">
            XOR // MINI RÉSEAU DE NEURONES
          </h2>
          <p className="text-xs pk-muted max-w-2xl">
            Réseau 2 → 16 → 1 en C apprenant la porte logique <strong className="pk-fg">XOR</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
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
            <span>Ia_Beginner/XOR/nn.c</span>
            <span className="pk-muted">XAVIER · SIGMOID · BACKPROP</span>
          </div>
          <pre className="text-[11px] sm:text-xs leading-relaxed pk-fg font-mono">
            <code>{C_SOURCES.xor}</code>
          </pre>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Primary action row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pk-surface p-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTrainToggle}
                className="ep-key ep-key-active flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                {isTraining ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isTraining ? 'Arrêter' : epoch === 0 ? "Entraîner l'IA" : 'Continuer'}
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

            <div className="flex items-center gap-4 text-xs">
              <span className="pk-muted">
                Cycles : <strong className="pk-fg">{epoch.toLocaleString('fr-FR')}</strong>
              </span>
              <span
                className={`border px-2 py-0.5 text-[11px] font-semibold ${
                  correctCount === 4 && epoch > 0
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                    : 'pk-badge'
                }`}
              >
                {epoch === 0
                  ? 'Non entraîné'
                  : correctCount === 4
                    ? '✓ Entraîné (4/4)'
                    : `En cours (${correctCount}/4)`}
              </span>
            </div>
          </div>

          {/* Optional advanced sliders */}
          {showOptions && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pk-surface p-3">
              <label className="space-y-1 text-[11px] pk-muted">
                <div className="flex justify-between">
                  <span>Neurones cachés (hidden_size)</span>
                  <span className="pk-accent font-semibold">{hiddenSize}</span>
                </div>
                <input
                  type="range"
                  min={4}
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
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={lr}
                  onChange={(e) => setLr(Number(e.target.value))}
                  className="ep-slider w-full"
                />
              </label>
            </div>
          )}

          {/* Simple interactive gate */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7 pk-surface p-4 flex flex-col justify-between gap-4">
              <div className="text-[11px] uppercase tracking-wider pk-accent">
                TEST EN DIRECT — CLIQUE SUR A OU B
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 py-2">
                <button
                  type="button"
                  onClick={() => setInputA((v) => (v ? 0 : 1))}
                  className={`ep-key w-20 h-20 flex flex-col items-center justify-center cursor-pointer ${
                    inputA === 1 ? 'ep-key-active pk-fg' : 'pk-muted'
                  }`}
                >
                  <span className="text-[10px] pk-muted">ENTRÉE A</span>
                  <span className="font-display text-4xl font-bold leading-none mt-0.5">{inputA}</span>
                </button>

                <span className="font-display text-2xl font-bold pk-accent tracking-widest">XOR</span>

                <button
                  type="button"
                  onClick={() => setInputB((v) => (v ? 0 : 1))}
                  className={`ep-key w-20 h-20 flex flex-col items-center justify-center cursor-pointer ${
                    inputB === 1 ? 'ep-key-active pk-fg' : 'pk-muted'
                  }`}
                >
                  <span className="text-[10px] pk-muted">ENTRÉE B</span>
                  <span className="font-display text-4xl font-bold leading-none mt-0.5">{inputB}</span>
                </button>

                <span className="font-display text-2xl font-bold pk-muted">=</span>

                <div
                  className={`w-24 h-20 border flex flex-col items-center justify-center ${
                    activeOk
                      ? 'border-emerald-500/50 bg-emerald-500/10'
                      : 'border-red-500/60 bg-red-500/10'
                  }`}
                  style={{ borderRadius: 'var(--pk-radius)' }}
                >
                  <span className="text-[10px] pk-muted">RÉPONSE IA</span>
                  <span className="font-display text-4xl font-bold pk-fg leading-none mt-0.5">
                    {activeOut}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t pk-border-subtle pt-2.5 text-xs">
                <span className="pk-muted">
                  Confiance : <strong className="pk-fg">{confidence}%</strong>{' '}
                  <span className="pk-accent-secondary">(brut : {activePred.toFixed(3)})</span>
                </span>
                <span className={activeOk ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                  {activeOk ? `✓ Correct (attendu : ${activeTarget})` : `✗ Erreur (attendu : ${activeTarget})`}
                </span>
              </div>
            </div>

            {/* Clean 4-case summary */}
            <div className="lg:col-span-5 pk-surface p-4 space-y-2.5">
              <div className="text-[11px] uppercase tracking-wider pk-accent">
                LES 4 COMBINAISONS
              </div>
              <div className="space-y-1.5">
                {results.map(({ x0, x1, target, out, pred, ok }) => {
                  const selected = inputA === x0 && inputB === x1;
                  return (
                    <button
                      key={`${x0}-${x1}`}
                      type="button"
                      onClick={() => {
                        setInputA(x0);
                        setInputB(x1);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 border text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'ep-key-active pk-fg'
                          : 'pk-surface pk-muted hover:border-white/40'
                      }`}
                    >
                      <span className="font-mono font-semibold">
                        {x0} XOR {x1} → {target}
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="pk-muted">{pred.toFixed(2)}</span>
                        <span className={ok ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                          {ok ? `✓ ${out}` : `✗ ${out}`}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
