import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronRight, Headphones } from 'lucide-react';
import { GravityGrid, type GravityMode } from './components/GravityGrid';
import { GravityItem } from './components/GravityItem';
import { HackerTransitionOverlay, ScrambleText } from './components/HackerTransition';
import { XorLab } from './components/labs/XorLab';
import { CircleLab } from './components/labs/CircleLab';
import { MnistLab } from './components/labs/MnistLab';
import { MyHunterLab } from './components/labs/MyHunterLab';
import { GraphicsFolderView } from './components/views/GraphicsFolderView';
import { IaFolderView } from './components/views/IaFolderView';
import { ProfileView } from './components/views/ProfileView';
import { ContactView } from './components/views/ContactView';
import { PORTFOLIO_CONFIG } from './data/config';
import { initWasmEngine, type EngineBackend } from './engines/iaEngine';

type ActivePane =
  | 'launcher'
  | 'graphics'
  | 'my_hunter'
  | 'ia'
  | 'xor'
  | 'circle'
  | 'mnist'
  | 'profile'
  | 'contact';

interface BreadcrumbStep {
  id: ActivePane;
  label: string;
}

interface PaneInfo {
  parent: ActivePane | null;
  section: 'launcher' | 'graphics' | 'ia' | 'profile' | 'contact';
  breadcrumbs: BreadcrumbStep[];
  transitionLabel: string;
}

const PANE_INFO: Record<ActivePane, PaneInfo> = {
  launcher: {
    parent: null,
    section: 'launcher',
    breadcrumbs: [{ id: 'launcher', label: 'ACCUEIL' }],
    transitionLabel: 'ACCUEIL',
  },
  graphics: {
    parent: 'launcher',
    section: 'graphics',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'graphics', label: 'PROJETS GRAPHIQUES' },
    ],
    transitionLabel: 'PROJETS GRAPHIQUES',
  },
  my_hunter: {
    parent: 'graphics',
    section: 'graphics',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'graphics', label: 'PROJETS GRAPHIQUES' },
      { id: 'my_hunter', label: 'MY_HUNTER (CYBER HUNTER)' },
    ],
    transitionLabel: 'PROJETS GRAPHIQUES / MY_HUNTER',
  },
  ia: {
    parent: 'launcher',
    section: 'ia',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'ia', label: 'PROJET PERSO · IA_BEGINNER' },
    ],
    transitionLabel: 'PROJET PERSO / IA_BEGINNER',
  },
  xor: {
    parent: 'ia',
    section: 'ia',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'ia', label: 'IA_BEGINNER' },
      { id: 'xor', label: 'XOR GATE' },
    ],
    transitionLabel: 'IA_BEGINNER / XOR GATE',
  },
  circle: {
    parent: 'ia',
    section: 'ia',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'ia', label: 'IA_BEGINNER' },
      { id: 'circle', label: 'CIRCLE 2D' },
    ],
    transitionLabel: 'IA_BEGINNER / CIRCLE 2D',
  },
  mnist: {
    parent: 'ia',
    section: 'ia',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'ia', label: 'IA_BEGINNER' },
      { id: 'mnist', label: 'M-MNIST [WIP]' },
    ],
    transitionLabel: 'IA_BEGINNER / M-MNIST',
  },
  profile: {
    parent: 'launcher',
    section: 'profile',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'profile', label: 'PARCOURS EPITECH & STACK' },
    ],
    transitionLabel: 'PARCOURS EPITECH & STACK',
  },
  contact: {
    parent: 'launcher',
    section: 'contact',
    breadcrumbs: [
      { id: 'launcher', label: 'ACCUEIL' },
      { id: 'contact', label: 'CONTACT' },
    ],
    transitionLabel: 'CONTACT',
  },
};

const HOME_MENU: { id: ActivePane; num: string; label: string; sub: string }[] = [
  {
    id: 'graphics',
    num: '1.',
    label: 'Projets Graphiques',
    sub: 'Epitech CSFML · My_Hunter jouable',
  },
  {
    id: 'ia',
    num: '2.',
    label: 'Ia_Beginner',
    sub: 'Projet perso ML · XOR, Circle, M-MNIST',
  },
  {
    id: 'profile',
    num: '3.',
    label: 'Parcours & Stack',
    sub: 'Cursus Epitech, compétences & audio',
  },
  {
    id: 'contact',
    num: '4.',
    label: 'Contact',
    sub: 'Email, GitHub, LinkedIn & message',
  },
];

const PANE_TRANSITION = {
  initial: { opacity: 0, x: -8, filter: 'contrast(1.45) brightness(1.2)' },
  animate: { opacity: 1, x: 0, filter: 'contrast(1) brightness(1)' },
  exit: { opacity: 0, x: 8, filter: 'contrast(1.45)' },
  transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const },
};

export default function App() {
  const [pane, setPane] = useState<ActivePane>('launcher');
  const [gravityMode, setGravityMode] = useState<GravityMode>('ATTRACT');
  const [backend, setBackend] = useState<EngineBackend>('C-PORT/F32');
  const [clock, setClock] = useState('--.--.---- --:--:--');
  const [telemetry, setTelemetry] = useState({ x: 0, y: 0, active: false });
  const stageRef = useRef<HTMLDivElement | null>(null);

  const info = PANE_INFO[pane];

  useEffect(() => {
    initWasmEngine().then(setBackend);
  }, []);

  useEffect(() => {
    if (stageRef.current) {
      stageRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pane]);

  // Live clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const formatted = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(
        now.getHours()
      )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      setClock(formatted);
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Keyboard shortcuts (0-4 for top-level sections, Escape to go up a folder, G for gravity)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Escape') {
        const parent = PANE_INFO[pane].parent;
        if (parent) setPane(parent);
      } else if (e.key === '0') setPane('launcher');
      else if (e.key === '1') setPane('graphics');
      else if (e.key === '2') setPane('ia');
      else if (e.key === '3') setPane('profile');
      else if (e.key === '4') setPane('contact');
      else if (e.key.toLowerCase() === 'g' && pane !== 'my_hunter') {
        setGravityMode((m) => (m === 'ATTRACT' ? 'REPEL' : m === 'REPEL' ? 'OFF' : 'ATTRACT'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pane]);

  const handleMouseTelemetry = useCallback((x: number, y: number, active: boolean) => {
    setTelemetry({ x, y, active });
  }, []);

  const cycleGravity = () => {
    setGravityMode((m) => (m === 'ATTRACT' ? 'REPEL' : m === 'REPEL' ? 'OFF' : 'ATTRACT'));
  };

  return (
    <div className="relative min-h-dvh w-full flex flex-col justify-between overflow-x-hidden">
      {/* Full-viewport interactive Gravity-Bending Grid */}
      <GravityGrid mode={gravityMode} onMouseTelemetry={handleMouseTelemetry} />

      {/* Subtle scanline + grain atmosphere */}
      <div className="noise-overlay fixed inset-0 z-[1] pointer-events-none" />

      {/* Hacker-style transition sweep whenever switching views */}
      <HackerTransitionOverlay paneKey={pane} targetPath={info.transitionLabel} />

      {/* Subtle viewport corner screws */}
      <span className="ep-screw fixed top-2.5 left-2.5 z-30 hidden lg:block pointer-events-none" aria-hidden="true" />
      <span className="ep-screw fixed top-2.5 right-2.5 z-30 hidden lg:block pointer-events-none" aria-hidden="true" />
      <span className="ep-screw fixed bottom-2.5 left-2.5 z-30 hidden lg:block pointer-events-none" aria-hidden="true" />
      <span className="ep-screw fixed bottom-2.5 right-2.5 z-30 hidden lg:block pointer-events-none" aria-hidden="true" />

      {/* TOP NAVIGATION BAR — Detailed clickable section breadcrumbs (no EP-01) */}
      <header className="ep-hud-bar relative z-20 border-b border-red-700/25 px-4 sm:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPane('launcher')}
              className="font-display text-lg sm:text-xl font-extrabold tracking-[0.26em] text-zinc-100 hover:text-red-500 transition-colors cursor-pointer pr-2 border-r border-red-700/30"
            >
              {PORTFOLIO_CONFIG.brand}
            </button>

            {info.parent && (
              <button
                type="button"
                onClick={() => setPane(info.parent!)}
                className="ep-key flex items-center gap-1 px-2 py-0.5 text-[11px] text-zinc-200 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3 text-red-500" />
                RETOUR
              </button>
            )}

            {/* Detailed clickable breadcrumb trail */}
            <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1 text-[11px] tracking-wider">
              {info.breadcrumbs.map((step, idx) => {
                const isLast = idx === info.breadcrumbs.length - 1;
                return (
                  <span key={step.id} className="inline-flex items-center gap-1">
                    {idx > 0 && <ChevronRight className="w-3 h-3 text-zinc-600" />}
                    {isLast ? (
                      <span className="border border-red-700/50 bg-red-700/18 px-2 py-0.5 text-zinc-100 font-semibold">
                        <ScrambleText text={step.label} />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPane(step.id)}
                        className="px-1.5 py-0.5 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        {step.label}
                      </button>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Hardware LEDs */}
            <div className="hidden xl:flex items-center gap-3 pr-3 border-r border-red-700/20 text-[9px] tracking-[0.18em] text-zinc-300/60">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-700 shadow-[0_0_8px_#cc0e0e]" />
                PWR
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse shadow-[0_0_8px_#dc1414]" />
                LINK
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full transition-all duration-150 ${
                    gravityMode !== 'OFF' && telemetry.active
                      ? 'bg-red-500 shadow-[0_0_10px_#cc0e0e]'
                      : 'bg-red-950 border border-red-700/40'
                  }`}
                />
                GRAV
              </span>
            </div>

            <a
              href={PORTFOLIO_CONFIG.playlistUrl}
              target="_blank"
              rel="noreferrer"
              title="Playlist recommandée (README.md)"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-zinc-300/75 hover:text-red-500 transition-colors"
            >
              <Headphones className="w-3.5 h-3.5" />
              AUDIO
            </a>

            <span className="text-[11px] text-zinc-300/75 tabular-nums hidden sm:inline">{clock}</span>

            <span className="ep-dymo hidden lg:inline-block px-2 py-0.5 text-[9px] font-semibold">
              {PORTFOLIO_CONFIG.tagLine}
            </span>
          </div>
        </div>
      </header>

      {/* OPEN CENTER GRID STAGE */}
      <main
        ref={stageRef}
        className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 flex items-center"
      >
        <div className="w-full flex items-center gap-5 lg:gap-8">
          {/* Left Floating Section Glyph Rail */}
          <aside
            aria-label="Navigation rapide"
            className="hidden md:flex flex-col items-center gap-3 shrink-0"
          >
            {(
              [
                { id: 'launcher', section: 'launcher', title: 'Accueil (0)', svg: 'M1 5V1h4M9 1h4v4M13 9v4H9M5 13H1V9' },
                { id: 'graphics', section: 'graphics', title: 'Projets Graphiques (1)', svg: 'M7 2a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM7 1v3M7 10v3M1 7h3M10 7h3' },
                { id: 'ia', section: 'ia', title: 'Projet Perso Ia_Beginner (2)', svg: 'M2 3h4c3 0 6 2 6 4s-3 4-6 4H2zM1 5h2M1 9h2' },
                { id: 'profile', section: 'profile', title: 'Parcours & Stack (3)', svg: 'M2 3h7l3 3v6H2zM9 3v3h3' },
                { id: 'contact', section: 'contact', title: 'Contact (4)', svg: 'M1 12L13 2M7 2h6v6M2 7v5h5' },
              ] as const
            ).map((item) => {
              const active = info.section === item.section;
              return (
                <GravityItem key={item.id} mode={gravityMode} radius={220}>
                  <button
                    type="button"
                    onClick={() => setPane(item.id)}
                    title={item.title}
                    className={`ep-key p-2.5 cursor-pointer ${
                      active ? 'ep-key-active' : 'text-red-500/80 hover:text-zinc-100'
                    }`}
                  >
                    <svg viewBox="0 0 14 14" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.3">
                      <path d={item.svg} />
                    </svg>
                  </button>
                </GravityItem>
              );
            })}
          </aside>

          {/* Main Active Content Area */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              {pane === 'launcher' && (
                <motion.div key="launcher" {...PANE_TRANSITION} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center">
                    {/* Left: 4 Top-Level Folder / Section Tiles on the Grid */}
                    <div className="md:col-span-6 grid grid-cols-2 gap-3.5 sm:gap-4 max-w-[520px] w-full mx-auto md:mx-0">
                      {/* Folder 01: PROJETS GRAPHIQUES */}
                      <GravityItem mode={gravityMode} radius={320}>
                        <button
                          type="button"
                          onClick={() => setPane('graphics')}
                          className="ep-grid-node group relative w-full aspect-[1.1/1] flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 cursor-pointer"
                        >
                          <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-red-600" />
                          <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-red-600" />
                          <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-red-600" />
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-red-600" />

                          <span className="absolute top-2 left-2.5 text-[10px] text-red-500/85">01</span>
                          <span className="absolute top-2 right-2.5 text-[9px] text-emerald-400 tracking-wider">JEU LIVE</span>

                          <svg
                            viewBox="0 0 64 64"
                            className="w-14 h-14 sm:w-16 sm:h-16 text-red-500 group-hover:text-zinc-100 transition-colors"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <circle cx="32" cy="32" r="18" />
                            <circle cx="32" cy="32" r="7" strokeDasharray="3 2" />
                            <path d="M32 6v12M32 46v12M6 32h12M46 32h12" />
                            <circle cx="32" cy="32" r="2" fill="currentColor" />
                          </svg>
                          <div className="text-center">
                            <span className="block font-display text-lg sm:text-xl font-bold tracking-[0.14em] uppercase text-zinc-100 text-glow">
                              GRAPHIQUES
                            </span>
                            <span className="block text-[10px] text-zinc-400 mt-0.5">My_Hunter · CSFML</span>
                          </div>
                        </button>
                      </GravityItem>

                      {/* Folder 02: IA_BEGINNER */}
                      <GravityItem mode={gravityMode} radius={320}>
                        <button
                          type="button"
                          onClick={() => setPane('ia')}
                          className="ep-grid-node group relative w-full aspect-[1.1/1] flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 cursor-pointer"
                        >
                          <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-red-600" />
                          <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-red-600" />
                          <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-red-600" />
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-red-600" />

                          <span className="absolute top-2 left-2.5 text-[10px] text-red-500/85">02</span>
                          <span className="absolute top-2 right-2.5 text-[9px] text-emerald-400 tracking-wider">3 DÉMOS</span>

                          <svg
                            viewBox="0 0 64 64"
                            className="w-14 h-14 sm:w-16 sm:h-16 text-red-500 group-hover:text-zinc-100 transition-colors"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <circle cx="12" cy="20" r="4" />
                            <circle cx="12" cy="44" r="4" />
                            <circle cx="32" cy="16" r="4" />
                            <circle cx="32" cy="32" r="4" />
                            <circle cx="32" cy="48" r="4" />
                            <circle cx="52" cy="32" r="5" />
                            <path
                              strokeWidth="1.25"
                              opacity="0.75"
                              d="M16 20L28 16M16 20L28 32M16 20L28 48M16 44L28 16M16 44L28 32M16 44L28 48M36 16L47 32M36 32L47 32M36 48L47 32"
                            />
                          </svg>
                          <div className="text-center">
                            <span className="block font-display text-lg sm:text-xl font-bold tracking-[0.14em] uppercase text-zinc-100 text-glow">
                              IA_BEGINNER
                            </span>
                            <span className="block text-[10px] text-zinc-400 mt-0.5">XOR · Circle · MNIST</span>
                          </div>
                        </button>
                      </GravityItem>

                      {/* Section 03: PARCOURS & STACK */}
                      <GravityItem mode={gravityMode} radius={320}>
                        <button
                          type="button"
                          onClick={() => setPane('profile')}
                          className="ep-grid-node group relative w-full aspect-[1.1/1] flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 cursor-pointer"
                        >
                          <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-red-600" />
                          <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-red-600" />
                          <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-red-600" />
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-red-600" />

                          <span className="absolute top-2 left-2.5 text-[10px] text-red-500/85">03</span>

                          <svg
                            viewBox="0 0 64 64"
                            className="w-14 h-14 sm:w-16 sm:h-16 text-red-500 group-hover:text-zinc-100 transition-colors"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M8 16h18l5 6h25v28H8z" />
                            <path d="M8 26h48" />
                            <path strokeWidth="1.4" opacity="0.75" d="M16 34h18M16 40h28M16 46h14" />
                          </svg>
                          <div className="text-center">
                            <span className="block font-display text-lg sm:text-xl font-bold tracking-[0.14em] uppercase text-zinc-100 text-glow">
                              PARCOURS
                            </span>
                            <span className="block text-[10px] text-zinc-400 mt-0.5">Epitech & Stack</span>
                          </div>
                        </button>
                      </GravityItem>

                      {/* Section 04: CONTACT */}
                      <GravityItem mode={gravityMode} radius={320}>
                        <button
                          type="button"
                          onClick={() => setPane('contact')}
                          className="ep-grid-node group relative w-full aspect-[1.1/1] flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 cursor-pointer"
                        >
                          <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-red-600" />
                          <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-red-600" />
                          <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-red-600" />
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-red-600" />

                          <span className="absolute top-2 left-2.5 text-[10px] text-red-500/85">04</span>

                          <svg
                            viewBox="0 0 64 64"
                            className="w-14 h-14 sm:w-16 sm:h-16 text-red-500 group-hover:text-zinc-100 transition-colors"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <rect x="8" y="14" width="48" height="36" />
                            <path d="M8 18l24 18 24-18" />
                          </svg>
                          <div className="text-center">
                            <span className="block font-display text-lg sm:text-xl font-bold tracking-[0.14em] uppercase text-zinc-100 text-glow">
                              CONTACT
                            </span>
                            <span className="block text-[10px] text-zinc-400 mt-0.5">Email & Liens</span>
                          </div>
                        </button>
                      </GravityItem>
                    </div>

                    {/* Right: First-page Presentation (Epitech + Graphics + Ia_Beginner) & Folder List */}
                    <div className="md:col-span-6 space-y-4">
                      <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 border border-red-700/50 bg-red-700/12 px-2.5 py-0.5 text-[10px] tracking-[0.2em] text-red-500 uppercase font-semibold">
                          <span>ÉTUDIANT À EPITECH</span>
                          <span className="text-zinc-500">·</span>
                          <span className="text-zinc-200">C / CSFML / SYSTÈMES</span>
                        </div>

                        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-wider text-zinc-100 uppercase text-glow leading-none">
                          {PORTFOLIO_CONFIG.brand}<span className="text-red-600">////</span>
                        </h1>

                        <p className="text-xs sm:text-[13px] leading-relaxed text-zinc-300/90 border-l-2 border-red-600 pl-3 py-0.5 bg-black/45">
                          Étudiant à <strong className="text-zinc-100">Epitech</strong>. Découvre mes projets du cursus
                          (comme <strong className="text-zinc-100">My_Hunter</strong> dans{' '}
                          <strong className="text-red-500">Projets Graphiques</strong>) ainsi que mon projet perso{' '}
                          <strong className="text-red-500">Ia_Beginner</strong> où j&apos;apprends le Machine Learning
                          from scratch — tout est testable directement ici !
                        </p>
                      </div>

                      <ol className="space-y-2 pt-0.5">
                        {HOME_MENU.map((item) => (
                          <li key={item.id}>
                            <GravityItem mode={gravityMode} radius={260}>
                              <button
                                type="button"
                                onClick={() => setPane(item.id)}
                                className="ep-grid-node group w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left cursor-pointer"
                              >
                                <span className="flex items-center gap-3">
                                  <span className="text-red-500 font-bold text-sm">{item.num}</span>
                                  <span className="text-sm font-semibold tracking-wider text-zinc-100 group-hover:translate-x-1 transition-transform uppercase">
                                    {item.label}
                                  </span>
                                </span>
                                <span className="text-[11px] text-zinc-400 group-hover:text-red-500 transition-colors">
                                  {item.sub}
                                </span>
                              </button>
                            </GravityItem>
                          </li>
                        ))}
                      </ol>

                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
                        <span>TOUCHES [1–4] · 2 DOSSIERS · 4 PROJETS TESTABLES</span>
                        <span className="text-red-500">GRAVITY: {gravityMode}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {pane === 'graphics' && (
                <motion.div key="graphics" {...PANE_TRANSITION}>
                  <GraphicsFolderView
                    gravityMode={gravityMode}
                    onOpenMyHunter={() => setPane('my_hunter')}
                  />
                </motion.div>
              )}

              {pane === 'my_hunter' && (
                <motion.div key="my_hunter" {...PANE_TRANSITION} className="ep-lab-surface p-4 sm:p-5">
                  <MyHunterLab onQuit={() => setPane('graphics')} />
                </motion.div>
              )}

              {pane === 'ia' && (
                <motion.div key="ia" {...PANE_TRANSITION}>
                  <IaFolderView
                    gravityMode={gravityMode}
                    backend={backend}
                    onSelect={(id) => setPane(id)}
                  />
                </motion.div>
              )}

              {pane === 'xor' && (
                <motion.div key="xor" {...PANE_TRANSITION} className="ep-lab-surface p-4 sm:p-6">
                  <XorLab backend={backend} />
                </motion.div>
              )}

              {pane === 'circle' && (
                <motion.div key="circle" {...PANE_TRANSITION} className="ep-lab-surface p-4 sm:p-6">
                  <CircleLab backend={backend} />
                </motion.div>
              )}

              {pane === 'mnist' && (
                <motion.div key="mnist" {...PANE_TRANSITION} className="ep-lab-surface p-4 sm:p-6">
                  <MnistLab />
                </motion.div>
              )}

              {pane === 'profile' && (
                <motion.div key="profile" {...PANE_TRANSITION} className="ep-lab-surface p-4 sm:p-6">
                  <ProfileView backend={backend} />
                </motion.div>
              )}

              {pane === 'contact' && (
                <motion.div key="contact" {...PANE_TRANSITION} className="ep-lab-surface p-4 sm:p-6">
                  <ContactView />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* BOTTOM NAVIGATION DECK */}
      <footer className="ep-hud-bar relative z-20 border-t border-red-700/25 px-4 sm:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Top-level Section Keys */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {(
              [
                { id: 'launcher', section: 'launcher', keyLabel: '0', text: 'ACCUEIL' },
                { id: 'graphics', section: 'graphics', keyLabel: '1', text: 'GRAPHIQUES' },
                { id: 'ia', section: 'ia', keyLabel: '2', text: 'IA_BEGINNER' },
                { id: 'profile', section: 'profile', keyLabel: '3', text: 'PARCOURS' },
                { id: 'contact', section: 'contact', keyLabel: '4', text: 'CONTACT' },
              ] as const
            ).map((btn) => (
              <GravityItem key={btn.id} mode={gravityMode} radius={180}>
                <button
                  type="button"
                  onClick={() => setPane(btn.id)}
                  className={`ep-key px-2.5 py-1.5 text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase cursor-pointer ${
                    info.section === btn.section ? 'ep-key-active' : 'text-zinc-300/80'
                  }`}
                >
                  <span className="text-red-500 mr-1">[{btn.keyLabel}]</span>
                  {btn.text}
                </button>
              </GravityItem>
            ))}
          </div>

          {/* Gravity Control & Mouse Telemetry */}
          <div className="flex flex-wrap items-center gap-2">
            <GravityItem mode={gravityMode} radius={180}>
              <button
                type="button"
                onClick={cycleGravity}
                title="Mode du champ de gravité (touche G)"
                className={`ep-key px-2.5 py-1.5 text-[10px] sm:text-[11px] tracking-wider uppercase cursor-pointer ${
                  gravityMode !== 'OFF' ? 'ep-key-active' : 'text-zinc-300/60'
                }`}
              >
                GRAV: {gravityMode}
              </button>
            </GravityItem>

            <div className="hidden md:flex items-center gap-2 border border-red-700/30 bg-black/70 px-2.5 py-1 text-[10px] tabular-nums text-red-500">
              <span>X:{String(telemetry.x).padStart(4, '0')}</span>
              <span>Y:{String(telemetry.y).padStart(4, '0')}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
