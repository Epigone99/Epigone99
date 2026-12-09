import { ExternalLink, GraduationCap, Headphones, Layers } from 'lucide-react';
import { EPITECH_HIGHLIGHTS, PORTFOLIO_CONFIG, STACK_GROUPS } from '../../data/config';
import type { EngineBackend } from '../../engines/iaEngine';

interface ProfileViewProps {
  backend: EngineBackend;
}

export function ProfileView({ backend }: ProfileViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-700/25 pb-3">
        <div>
          <span className="text-[10px] tracking-[0.2em] text-red-500/80 uppercase">
            PRÉSENTATION // MODULE 04
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-zinc-100 uppercase text-glow">
            {PORTFOLIO_CONFIG.brand} // ÉTUDIANT EPITECH
          </h2>
        </div>
        <span className="border border-red-700/40 bg-red-700/10 px-2.5 py-1 text-[10px] tracking-widest text-red-500">
          {PORTFOLIO_CONFIG.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-3">
          <div className="border border-red-700/25 bg-black/55 p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-[11px] text-red-500/90 uppercase">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>PARCOURS & PROJET PERSO</span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-200/85">
              {PORTFOLIO_CONFIG.introShort}
            </p>
            <div className="space-y-2 pt-1">
              {EPITECH_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="border-l-2 border-red-600 pl-3 py-0.5 bg-red-700/5">
                  <div className="text-[11px] font-semibold text-zinc-100 uppercase">{item.title}</div>
                  <p className="text-[11px] text-zinc-300/80 leading-relaxed mt-0.5">{item.desc}</p>
                </div>
              ))}
            </div>
            <blockquote className="text-[11px] italic text-red-500/90 pt-1">
              « {PORTFOLIO_CONFIG.motto} »
            </blockquote>
          </div>

          <div className="border border-red-700/25 bg-black/55 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-red-500/90">
              <span className="flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5" />
                AUDIO LINK (README.MD)
              </span>
              <span className="text-zinc-400/60">PLAYLIST</span>
            </div>
            <p className="text-[11px] text-zinc-300/75">
              La playlist qui accompagne le projet Ia_Beginner.
            </p>
            <a
              href={PORTFOLIO_CONFIG.playlistUrl}
              target="_blank"
              rel="noreferrer"
              className="ep-key inline-flex items-center gap-2 px-3 py-1.5 text-xs uppercase tracking-wider text-zinc-200"
            >
              Ouvrir sur YouTube Music
              <ExternalLink className="w-3.5 h-3.5 text-red-500" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 border border-red-700/25 bg-black/55 p-3.5 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] text-red-500/90 uppercase">
              <Layers className="w-3.5 h-3.5" />
              <span>STACK & COMPÉTENCES</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STACK_GROUPS.map((group) => (
                <div key={group.category} className="border border-red-700/20 bg-black/60 p-3 space-y-2">
                  <div className="text-[10px] tracking-[0.16em] text-red-500 font-semibold">
                    {group.category}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="border border-red-700/25 bg-red-700/8 px-2 py-0.5 text-[11px] text-zinc-200/90"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-red-700/20 pt-2.5 flex flex-wrap justify-between gap-2 text-[11px] text-zinc-400">
            <span>MOTEUR DÉMOS : <strong className="text-red-500">{backend}</strong></span>
            <span>COMPILE WASM : <code className="text-zinc-200">npm run build:wasm</code></span>
          </div>
        </div>
      </div>
    </div>
  );
}
