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
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-red-700/25 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] tracking-[0.2em] text-red-500 uppercase">
              PROJET PERSO IA_BEGINNER // 01
            </span>
            <span className="border border-red-700/40 bg-red-700/10 px-1.5 py-0.5 text-[10px] text-red-500">
              {backend}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-zinc-100 uppercase text-glow">
            XOR // MINI RÉSEAU DE NEURONES
          </h2>
          <p className="text-xs text-zinc-300/80 max-w-2xl">
            Ce réseau en C apprend la règle <strong className="text-zinc-100">XOR</strong> (la sortie vaut{' '}
            <strong className="text-zinc-100">1</strong> si A et B sont différents, sinon <strong className="text-zinc-100">0</strong>).
            Clique sur <strong className="text-red-500">Entraîner l&apos;IA</strong> puis teste les interrupteurs A et B !
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            className={`ep-key flex items-center gap-1.5 px-2.5 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
              showOptions ? 'ep-key-active' : 'text-zinc-300/80'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Options
          </button>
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
      </div>

      {showCode ? (
        <div className="border border-red-700/30 bg-black/75 p-3 sm:p-4 overflow-x-auto">
          <div className="mb-2 flex items-center justify-between text-[11px] text-red-500/85">
            <span>Ia_Beginner/XOR/nn.c</span>
            <span>XAVIER · SIGMOID · BACKPROP</span>
          </div>
          <pre className="text-[11px] sm:text-xs leading-relaxed text-zinc-200/90 font-mono">
            <code>{C_SOURCES.xor}</code>
          </pre>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Primary action row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-red-700/25 bg-black/50 p-3">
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
                className="ep-key flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-wider text-zinc-300/85 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="text-zinc-400">
                Cycles : <strong className="text-zinc-100">{epoch.toLocaleString('fr-FR')}</strong>
              </span>
              <span
                className={`border px-2 py-0.5 text-[11px] font-semibold ${
                  correctCount === 4 && epoch > 0
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                    : 'border-red-700/40 bg-red-700/10 text-red-500'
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-red-700/25 bg-black/55 p-3">
              <label className="space-y-1 text-[11px] text-zinc-300/80">
                <div className="flex justify-between">
                  <span>Neurones cachés (hidden_size)</span>
                  <span className="text-red-500 font-semibold">{hiddenSize}</span>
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

              <label className="space-y-1 text-[11px] text-zinc-300/80">
                <div className="flex justify-between">
                  <span>Vitesse d&apos;apprentissage (lr)</span>
                  <span className="text-red-500 font-semibold">{lr.toFixed(2)}</span>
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
            <div className="lg:col-span-7 border border-red-700/30 bg-black/55 p-4 flex flex-col justify-between gap-4">
              <div className="text-[11px] uppercase tracking-wider text-red-500">
                TEST EN DIRECT — CLIQUE SUR A OU B
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 py-2">
                <button
                  type="button"
                  onClick={() => setInputA((v) => (v ? 0 : 1))}
                  className={`ep-key w-20 h-20 flex flex-col items-center justify-center cursor-pointer ${
                    inputA === 1 ? 'ep-key-active' : 'text-zinc-300'
                  }`}
                >
                  <span className="text-[10px] text-zinc-400">ENTRÉE A</span>
                  <span className="font-display text-4xl font-bold leading-none mt-0.5">{inputA}</span>
                </button>

                <span className="font-display text-2xl font-bold text-red-500 tracking-widest">XOR</span>

                <button
                  type="button"
                  onClick={() => setInputB((v) => (v ? 0 : 1))}
                  className={`ep-key w-20 h-20 flex flex-col items-center justify-center cursor-pointer ${
                    inputB === 1 ? 'ep-key-active' : 'text-zinc-300'
                  }`}
                >
                  <span className="text-[10px] text-zinc-400">ENTRÉE B</span>
                  <span className="font-display text-4xl font-bold leading-none mt-0.5">{inputB}</span>
                </button>

                <span className="font-display text-2xl font-bold text-zinc-400">=</span>

                <div
                  className={`w-24 h-20 border flex flex-col items-center justify-center ${
                    activeOk
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : 'border-red-600/70 bg-red-700/15'
                  }`}
                >
                  <span className="text-[10px] text-zinc-400">RÉPONSE IA</span>
                  <span className="font-display text-4xl font-bold text-zinc-100 leading-none mt-0.5">
                    {activeOut}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-red-700/20 pt-2.5 text-xs">
                <span className="text-zinc-300">
                  Confiance : <strong className="text-zinc-100">{confidence}%</strong>{' '}
                  <span className="text-zinc-500">(brut : {activePred.toFixed(3)})</span>
                </span>
                <span className={activeOk ? 'text-emerald-400 font-semibold' : 'text-red-500 font-semibold'}>
                  {activeOk ? `✓ Correct (attendu : ${activeTarget})` : `✗ Erreur (attendu : ${activeTarget})`}
                </span>
              </div>
            </div>

            {/* Clean 4-case summary */}
            <div className="lg:col-span-5 border border-red-700/25 bg-black/55 p-4 space-y-2.5">
              <div className="text-[11px] uppercase tracking-wider text-red-500">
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
                          ? 'border-red-600 bg-red-700/18 text-zinc-100'
                          : 'border-red-700/20 bg-black/45 text-zinc-300 hover:border-red-600/60'
                      }`}
                    >
                      <span className="font-mono font-semibold">
                        {x0} XOR {x1} → {target}
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="text-zinc-400">{pred.toFixed(2)}</span>
                        <span className={ok ? 'text-emerald-400 font-semibold' : 'text-red-500 font-semibold'}>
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
