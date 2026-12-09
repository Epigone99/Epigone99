import { Crosshair, Play, Plus } from 'lucide-react';
import { GravityItem } from '../GravityItem';
import type { GravityMode } from '../GravityGrid';

interface GraphicsFolderViewProps {
  gravityMode: GravityMode;
  onOpenMyHunter: () => void;
}

export function GraphicsFolderView({ gravityMode, onOpenMyHunter }: GraphicsFolderViewProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 border border-red-700/50 bg-red-700/12 px-2.5 py-0.5 text-[10px] tracking-[0.2em] text-red-500 uppercase font-semibold">
          <span>DOSSIER · CURSUS EPITECH</span>
          <span className="text-zinc-500">·</span>
          <span className="text-zinc-200">C / CSFML</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wider text-zinc-100 uppercase text-glow">
          PROJETS GRAPHIQUES<span className="text-red-600">////</span>
        </h2>
        <p className="text-xs sm:text-[13px] text-zinc-300/85 max-w-2xl">
          Mes projets graphiques réalisés à Epitech en C avec la bibliothèque <strong className="text-zinc-100">CSFML</strong>{' '}
          (rendu temps réel, spritesheets, physique simple, audio et HUD). Clique sur un projet pour y jouer directement ici !
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Featured Playable Card: MY_HUNTER (CYBER HUNTER) */}
        <GravityItem mode={gravityMode} radius={340} className="lg:col-span-8">
          <div className="ep-grid-node relative overflow-hidden flex flex-col sm:flex-row">
            <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-red-600 z-10" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-red-600 z-10" />
            <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-red-600 z-10" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-red-600 z-10" />

            {/* Live visual preview using the real my_hunter sky/city/drone sprites */}
            <div className="relative sm:w-64 h-48 sm:h-auto shrink-0 overflow-hidden border-b sm:border-b-0 sm:border-r border-red-700/35 bg-black">
              <img
                src={`${import.meta.env.BASE_URL}assets/my_hunter/bg/sky.png`}
                alt="Cyber Hunter sky"
                className="absolute inset-0 w-full h-full object-cover opacity-85"
              />
              <img
                src={`${import.meta.env.BASE_URL}assets/my_hunter/bg/city_far.png`}
                alt="Cyber Hunter city far"
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              <img
                src={`${import.meta.env.BASE_URL}assets/my_hunter/bg/city_near.png`}
                alt="Cyber Hunter city near"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-red-950/25" />

              {/* Animated drone preview badge */}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-black/80 border border-red-600/60 px-2 py-0.5 text-[10px] text-emerald-400 tracking-wider">
                <Crosshair className="w-3 h-3 text-red-500" />
                JOUABLE EN DIRECT
              </div>

              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] text-zinc-200 font-mono">
                <span className="bg-black/75 px-1.5 py-0.5 border border-red-700/40">1280×720 · 60 FPS</span>
                <span className="bg-red-700/90 text-black font-bold px-1.5 py-0.5">CSFML</span>
              </div>
            </div>

            {/* Project Info */}
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[0.2em] text-red-500 uppercase">
                    01 // EPITECH PGE 1
                  </span>
                  <span className="text-[10px] text-zinc-400">C99 · CSFML · AUDIO</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-zinc-100 uppercase text-glow">
                  MY_HUNTER — CYBER HUNTER
                </h3>
                <p className="text-xs leading-relaxed text-zinc-300/85">
                  Shooter d&apos;arcade cyberpunk où tu interceptes 3 classes de drones (Recon, Glitch et Heavy blindé) au-dessus
                  de la ville, avec système de combos vocaux, changement de décor par niveau et mode{' '}
                  <strong className="text-zinc-100">Sandevistan</strong> (slow-motion).
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['Spritesheets animés', '3 types de drones', 'Sandevistan (slow-mo)', 'Combos & Sons'].map((tag) => (
                    <span
                      key={tag}
                      className="border border-red-700/30 bg-red-700/10 px-2 py-0.5 text-[10px] text-zinc-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenMyHunter}
                  className="ep-key ep-key-active flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Lancer Cyber Hunter
                </button>
              </div>
            </div>
          </div>
        </GravityItem>

        {/* Future Epitech Graphics Slot */}
        <div className="lg:col-span-4 border border-dashed border-red-700/35 bg-black/45 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] text-zinc-500 uppercase tracking-[0.18em]">
              <span>02 // EMPLACEMENT LIBRE</span>
              <Plus className="w-3.5 h-3.5 text-red-700" />
            </div>
            <h3 className="font-display text-xl font-bold tracking-wider text-zinc-400 uppercase">
              PROCHAINS PROJETS GRAPHIQUES
            </h3>
            <p className="text-xs leading-relaxed text-zinc-500">
              Dossier prêt à accueillir la suite du cursus graphique Epitech (ex. <code className="text-zinc-400">my_radar</code>,{' '}
              <code className="text-zinc-400">my_world</code>, <code className="text-zinc-400">my_rpg</code>…).
            </p>
          </div>
          <div className="text-[10px] tracking-widest text-red-700/80 uppercase">
            STATUT : EN ATTENTE DE DÉPLOIEMENT
          </div>
        </div>
      </div>
    </div>
  );
}
