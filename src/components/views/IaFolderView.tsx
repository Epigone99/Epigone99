import { Play } from 'lucide-react';
import { GravityItem } from '../GravityItem';
import type { GravityMode } from '../GravityGrid';
import type { EngineBackend } from '../../engines/iaEngine';

interface IaFolderViewProps {
  gravityMode: GravityMode;
  backend: EngineBackend;
  onSelect: (id: 'xor' | 'circle' | 'mnist') => void;
}

export function IaFolderView({ gravityMode, backend, onSelect }: IaFolderViewProps) {
  const modules = [
    {
      id: 'xor' as const,
      num: '01',
      status: 'LIVE',
      statusClass: 'pk-accent',
      title: 'XOR GATE',
      subtitle: 'Réseau 2 → 16 → 1',
      desc: "Perceptron multicouche en C (initialisation Xavier, sigmoïde, rétropropagation) pour la porte logique XOR.",
      action: 'Ouvrir XOR',
    },
    {
      id: 'circle' as const,
      num: '02',
      status: 'LIVE',
      statusClass: 'pk-accent',
      title: 'CIRCLE 2D',
      subtitle: 'Classification géométrique',
      desc: "Classification de points dans ou hors d'un cercle de rayon 0.7 avec carte 2D et rendu ASCII.",
      action: 'Ouvrir Circle',
    },
    {
      id: 'mnist' as const,
      num: '03',
      status: 'WIP',
      statusClass: 'pk-muted',
      title: 'M-MNIST',
      subtitle: 'Chiffres manuscrits 28×28',
      desc: "Module en cours en C : pad de dessin 28×28 et test du parser d'options CLI.",
      action: 'Ouvrir M-MNIST',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <div className="pk-badge inline-flex items-center gap-2 px-2.5 py-0.5 text-[10px] tracking-[0.2em] uppercase font-semibold">
            <span>DOSSIER · PROJET PERSO</span>
            <span className="pk-muted">·</span>
            <span className="pk-fg">MACHINE LEARNING EN C</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wider pk-fg uppercase text-glow">
            IA_BEGINNER<span className="pk-accent-secondary">////</span>
          </h2>
          <p className="text-xs sm:text-[13px] pk-muted max-w-2xl">
            Réseaux de neurones codés en C sans dépendance externe.
          </p>
        </div>

        <span className="pk-surface px-2.5 py-1 text-[10px] tracking-widest pk-accent">
          MOTEUR : {backend}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <GravityItem key={mod.id} mode={gravityMode} radius={300}>
            <div className="ep-grid-node relative h-full p-5 flex flex-col justify-between gap-4">
              <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l pk-corner" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r pk-corner" />
              <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l pk-corner" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r pk-corner" />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] tracking-widest">
                  <span className="pk-muted">{mod.num} // IA_BEGINNER</span>
                  <span className={`font-semibold ${mod.statusClass}`}>[{mod.status}]</span>
                </div>
                <h3 className="font-display text-2xl font-bold tracking-wider pk-fg uppercase text-glow">
                  {mod.title}
                </h3>
                <div className="text-[11px] pk-accent font-medium">{mod.subtitle}</div>
                <p className="text-xs leading-relaxed pk-muted pt-1">{mod.desc}</p>
              </div>

              <button
                type="button"
                onClick={() => onSelect(mod.id)}
                className="ep-key ep-key-active w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {mod.action}
              </button>
            </div>
          </GravityItem>
        ))}
      </div>
    </div>
  );
}
