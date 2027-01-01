import { Crosshair, Play, Radar } from 'lucide-react';
import { GravityItem } from '../GravityItem';
import type { GravityMode } from '../GravityGrid';

interface GraphicsFolderViewProps {
  gravityMode: GravityMode;
  onOpenMyHunter: () => void;
  onOpenMyRadar: () => void;
}

export function GraphicsFolderView({
  gravityMode,
  onOpenMyHunter,
  onOpenMyRadar,
}: GraphicsFolderViewProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="pk-badge inline-flex items-center gap-2 px-2.5 py-0.5 text-[10px] tracking-[0.2em] uppercase font-semibold">
          <span>DOSSIER · CURSUS EPITECH</span>
          <span className="pk-muted">·</span>
          <span className="pk-fg">C / CSFML</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wider pk-fg uppercase text-glow">
          PROJETS GRAPHIQUES<span className="pk-accent-secondary">////</span>
        </h2>
        <p className="text-xs sm:text-[13px] pk-muted max-w-2xl">
          Projets graphiques Epitech en C / CSFML.
        </p>
      </div>

      <div className="space-y-4">
        {/* 01 // Featured Playable Card: MY_HUNTER (CYBER HUNTER) */}
        <GravityItem mode={gravityMode} radius={340}>
          <div className="ep-grid-node relative overflow-hidden flex flex-col sm:flex-row">
            <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l pk-corner z-10" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r pk-corner z-10" />
            <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l pk-corner z-10" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r pk-corner z-10" />

            {/* Live visual preview using the real my_hunter sky/city/drone sprites */}
            <div className="relative sm:w-64 h-48 sm:h-auto shrink-0 overflow-hidden border-b sm:border-b-0 sm:border-r pk-border bg-black">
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
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />

              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-black/85 border pk-border-strong px-2 py-0.5 text-[10px] pk-accent tracking-wider">
                <Crosshair className="w-3 h-3 pk-accent" />
                JOUABLE EN DIRECT
              </div>

              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] pk-fg font-mono">
                <span className="bg-black/80 px-1.5 py-0.5 border pk-border">1280×720 · 60 FPS</span>
                <span className="pk-btn-solid font-bold px-1.5 py-0.5">CSFML</span>
              </div>
            </div>

            {/* Project Info */}
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[0.2em] pk-accent uppercase">
                    01 // EPITECH PGE 1
                  </span>
                  <span className="text-[10px] pk-muted">C99 · CSFML · AUDIO</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wider pk-fg uppercase text-glow">
                  MY_HUNTER — CYBER HUNTER
                </h3>
                <p className="text-xs leading-relaxed pk-muted">
                  Shooter 2D en CSFML : 3 classes de drones (Recon, Glitch, Heavy), spritesheets animés, combos audio et
                  slow-motion (<strong className="pk-fg">Sandevistan</strong>).
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['Spritesheets animés', '3 types de drones', 'Sandevistan (slow-mo)', 'Combos & Sons'].map((tag) => (
                    <span key={tag} className="pk-chip px-2 py-0.5 text-[10px]">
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

        {/* 02 // Featured Live Simulation Card: MY_RADAR */}
        <GravityItem mode={gravityMode} radius={340}>
          <div className="ep-grid-node relative overflow-hidden flex flex-col sm:flex-row">
            <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l pk-corner z-10" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r pk-corner z-10" />
            <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l pk-corner z-10" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r pk-corner z-10" />

            {/* Live visual preview using the real my_radar map & radar zones */}
            <div className="relative sm:w-64 h-48 sm:h-auto shrink-0 overflow-hidden border-b sm:border-b-0 sm:border-r pk-border bg-[#09090c]">
              <img
                src={`${import.meta.env.BASE_URL}assets/my_radar/map.png`}
                alt="My_Radar airspace map"
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              {/* Subtle radar tower rings overlay */}
              <svg
                viewBox="0 0 256 192"
                className="absolute inset-0 w-full h-full pointer-events-none"
                fill="none"
              >
                <circle cx="88" cy="76" r="34" fill="rgba(56,189,248,0.10)" stroke="rgba(56,189,248,0.75)" strokeWidth="1.2" />
                <circle cx="176" cy="116" r="40" fill="rgba(56,189,248,0.10)" stroke="rgba(56,189,248,0.75)" strokeWidth="1.2" />
                <rect x="116" y="88" width="12" height="12" stroke="rgba(74,222,128,0.9)" strokeWidth="1.2" />
                <rect x="148" y="64" width="12" height="12" stroke="rgba(74,222,128,0.9)" strokeWidth="1.2" />
              </svg>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30" />

              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-black/85 border pk-border-strong px-2 py-0.5 text-[10px] pk-accent tracking-wider">
                <Radar className="w-3 h-3 pk-accent" />
                SIMULATION LIVE
              </div>

              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] pk-fg font-mono">
                <span className="bg-black/80 px-1.5 py-0.5 border pk-border">1920×1080 · O(N)</span>
                <span className="pk-btn-solid font-bold px-1.5 py-0.5">CSFML</span>
              </div>
            </div>

            {/* Project Info */}
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[0.2em] pk-accent uppercase">
                    02 // EPITECH PGE 1
                  </span>
                  <span className="text-[10px] pk-muted">C99 · CSFML · HASH GRID</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wider pk-fg uppercase text-glow">
                  MY_RADAR — CONTRÔLE AÉRIEN 2D
                </h3>
                <p className="text-xs leading-relaxed pk-muted">
                  Simulateur de trafic aérien 2D en CSFML : collisions par grille spatiale 60×34 (O(N)), zones de tours
                  de contrôle, rendu flyweight et parsing de scripts <code className="pk-fg">.rdr</code>.
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['Grille spatiale O(N)', 'Tours de contrôle', 'Rendu Flyweight', 'Parser scripts .rdr'].map((tag) => (
                    <span key={tag} className="pk-chip px-2 py-0.5 text-[10px]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenMyRadar}
                  className="ep-key ep-key-active flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Lancer My_Radar
                </button>
              </div>
            </div>
          </div>
        </GravityItem>
      </div>
    </div>
  );
}
