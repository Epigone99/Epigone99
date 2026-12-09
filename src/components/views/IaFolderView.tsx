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
      statusClass: 'text-emerald-400',
      title: 'XOR GATE',
      subtitle: 'Mini réseau de neurones 2 → 16 → 1',
      desc: "Apprend la porte logique XOR de zéro en C (matrices, initialisation Xavier, sigmoïde et rétropropagation). Entraîne-le en 1 clic et teste les entrées A et B.",
      action: 'Tester XOR',
    },
    {
      id: 'circle' as const,
      num: '02',
      status: 'LIVE',
      statusClass: 'text-emerald-400',
      title: 'CIRCLE 2D',
      subtitle: 'Reconnaissance de forme géométrique',
      desc: "Classe les points dans ou hors d'un cercle de rayon 0.7. Regarde la zone rouge se former en direct puis survole la grille pour tester ses prédictions.",
      action: 'Tester Circle',
    },
    {
      id: 'mnist' as const,
      num: '03',
      status: 'WIP',
      statusClass: 'text-amber-300',
      title: 'M-MNIST',
      subtitle: 'Reconnaissance de chiffres manuscrits',
      desc: "Prochaine étape du parcours (en cours en C) : pad de dessin 28×28 déjà prêt et simulateur CLI pour tester le parser d'options en 1 clic.",
      action: 'Ouvrir M-MNIST',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 border border-red-700/50 bg-red-700/12 px-2.5 py-0.5 text-[10px] tracking-[0.2em] text-red-500 uppercase font-semibold">
            <span>DOSSIER · PROJET PERSO</span>
            <span className="text-zinc-500">·</span>
            <span className="text-zinc-200">MACHINE LEARNING EN C</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wider text-zinc-100 uppercase text-glow">
            IA_BEGINNER<span className="text-red-600">////</span>
          </h2>
          <p className="text-xs sm:text-[13px] text-zinc-300/85 max-w-2xl">
            Mon projet personnel pour apprendre le Machine Learning sans librairie externe : chaque étape est codée en C pur
            et testable directement dans ton navigateur.
          </p>
        </div>

        <span className="border border-red-700/40 bg-black/65 px-2.5 py-1 text-[10px] tracking-widest text-red-500">
          MOTEUR : {backend}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <GravityItem key={mod.id} mode={gravityMode} radius={300}>
            <div className="ep-grid-node relative h-full p-5 flex flex-col justify-between gap-4">
              <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-red-600" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-red-600" />
              <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-red-600" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-red-600" />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] tracking-widest">
                  <span className="text-red-500">{mod.num} // IA_BEGINNER</span>
                  <span className={mod.statusClass}>{mod.status}</span>
                </div>
                <h3 className="font-display text-2xl font-bold tracking-wider text-zinc-100 uppercase text-glow">
                  {mod.title}
                </h3>
                <div className="text-[11px] text-red-500/90 font-medium">{mod.subtitle}</div>
                <p className="text-xs leading-relaxed text-zinc-300/80 pt-1">{mod.desc}</p>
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
