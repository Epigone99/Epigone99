import { GraduationCap, Layers } from 'lucide-react';
import { EPITECH_HIGHLIGHTS, PORTFOLIO_CONFIG, STACK_GROUPS } from '../../data/config';
import type { EngineBackend } from '../../engines/iaEngine';

interface ProfileViewProps {
  backend: EngineBackend;
}

export function ProfileView({ backend }: ProfileViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pk-border pb-3">
        <div>
          <span className="text-[10px] tracking-[0.2em] pk-muted uppercase">
            PRÉSENTATION // PARCOURS
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider pk-fg uppercase text-glow">
            {PORTFOLIO_CONFIG.brand} // ÉTUDIANT EPITECH
          </h2>
        </div>
        <span className="pk-badge px-2.5 py-1 text-[10px] tracking-widest">
          {PORTFOLIO_CONFIG.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5">
          <div className="pk-surface p-3.5 space-y-3 h-full">
            <div className="flex items-center gap-2 text-[11px] pk-accent uppercase">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>PARCOURS & PROJET PERSO</span>
            </div>
            <p className="text-xs leading-relaxed pk-muted">
              {PORTFOLIO_CONFIG.introShort}
            </p>
            <div className="space-y-2 pt-1">
              {EPITECH_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="pk-callout pl-3 pr-2 py-1">
                  <div className="text-[11px] font-semibold pk-fg uppercase">{item.title}</div>
                  <p className="text-[11px] pk-muted leading-relaxed mt-0.5">{item.desc}</p>
                </div>
              ))}
            </div>
            <blockquote className="text-[11px] italic pk-accent pt-1">
              « {PORTFOLIO_CONFIG.motto} »
            </blockquote>
          </div>
        </div>

        <div className="lg:col-span-7 pk-surface p-3.5 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] pk-accent uppercase">
              <Layers className="w-3.5 h-3.5" />
              <span>STACK & COMPÉTENCES</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STACK_GROUPS.map((group) => (
                <div key={group.category} className="pk-surface p-3 space-y-2">
                  <div className="text-[10px] tracking-[0.16em] pk-accent font-semibold">
                    {group.category}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span key={item} className="pk-chip px-2 py-0.5 text-[11px]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pk-border-subtle pt-2.5 flex flex-wrap justify-between gap-2 text-[11px] pk-muted">
            <span>MOTEUR DÉMOS : <strong className="pk-accent">{backend}</strong></span>
            <span>COMPILE WASM : <code className="pk-fg">npm run build:wasm</code></span>
          </div>
        </div>
      </div>
    </div>
  );
}
