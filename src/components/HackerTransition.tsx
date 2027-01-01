import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const GLYPHS = '0123456789ABCDEF#$%/@[]_<>';

/** Rapid hacker text-decode scramble when `text` changes */
export function ScrambleText({ text, className = '' }: { text: string; className?: string }) {
  const [display, setDisplay] = useState(text);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = 14;
    const id = window.setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const lockedCount = Math.floor(progress * text.length);

      let out = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ' || text[i] === '/' || text[i] === '-') {
          out += text[i];
        } else if (i < lockedCount) {
          out += text[i];
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(out);

      if (frame >= totalFrames) {
        window.clearInterval(id);
        setDisplay(text);
      }
    }, 22);

    return () => window.clearInterval(id);
  }, [text]);

  return <span className={className}>{display}</span>;
}

interface HackerTransitionOverlayProps {
  paneKey: string;
  targetPath: string;
}

function randomHex(len: number): string {
  let s = '';
  for (let i = 0; i < len; i++) {
    s += GLYPHS[Math.floor(Math.random() * 16)];
  }
  return s;
}

/** Fast (~320ms) Project_K wireframe telemetry sweep on every page change */
export function HackerTransitionOverlay({ paneKey, targetPath }: HackerTransitionOverlayProps) {
  const [active, setActive] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const firstMount = useRef(true);

  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false;
      return;
    }

    setActive(true);
    let tick = 0;

    const updateLines = () => {
      tick++;
      const pct = Math.min(100, tick * 25);
      setLines([
        `❯ PK.SWITCH // ${targetPath}`,
        `> MEM_MAP 0x${randomHex(6)} -> 0x${randomHex(6)} [${pct}%]`,
        `> SIG_VERIFY :: ${randomHex(4)}:${randomHex(4)}:${randomHex(4)} [OK]`,
      ]);
    };

    updateLines();
    const scrambleId = window.setInterval(updateLines, 55);
    const hideId = window.setTimeout(() => {
      window.clearInterval(scrambleId);
      setActive(false);
    }, 320);

    return () => {
      window.clearInterval(scrambleId);
      window.clearTimeout(hideId);
    };
  }, [paneKey, targetPath]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={`hack-${paneKey}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.1 }}
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
          style={{ backgroundColor: 'rgba(var(--pk-bg-rgb), 0.55)' }}
        >
          {/* Sweeping Project_K wireframe scan beam */}
          <motion.div
            initial={{ top: '-12%' }}
            animate={{ top: '110%' }}
            transition={{ duration: 0.3, ease: 'linear' }}
            className="absolute left-0 right-0 h-20"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(var(--pk-accent-rgb), 0.14) 45%, rgba(var(--pk-accent-rgb), 0.55) 50%, rgba(var(--pk-accent-rgb), 0.14) 55%, transparent 100%)',
            }}
          />

          {/* Glitch horizontal wireframe bars */}
          <motion.div
            initial={{ scaleX: 0.2, x: '-20%', opacity: 0.9 }}
            animate={{ scaleX: 1.2, x: '15%', opacity: 0 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
            className="absolute top-[28%] left-0 right-0 h-[1px]"
            style={{
              backgroundColor: 'rgba(var(--pk-accent-rgb), 0.75)',
              boxShadow: '0 0 10px rgba(var(--pk-accent-rgb), 0.55)',
            }}
          />
          <motion.div
            initial={{ scaleX: 0.3, x: '25%', opacity: 0.85 }}
            animate={{ scaleX: 1.1, x: '-15%', opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="absolute top-[68%] left-0 right-0 h-[2px]"
            style={{
              backgroundColor: 'rgba(var(--pk-accent-rgb), 0.55)',
              boxShadow: '0 0 12px rgba(var(--pk-accent-rgb), 0.45)',
            }}
          />

          {/* Crisp Project_K terminal readout box */}
          <div className="absolute inset-0 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0.95, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.14 }}
              className="border pk-border-strong px-4 py-3 max-w-md w-full font-mono text-[11px] sm:text-xs space-y-1"
              style={{
                backgroundColor: 'rgba(var(--pk-bg-rgb), 0.92)',
                borderRadius: 'var(--pk-radius)',
                boxShadow: '0 0 28px rgba(var(--pk-accent-rgb), 0.16)',
              }}
            >
              {lines.map((line, idx) => (
                <div
                  key={idx}
                  className={idx === 0 ? 'pk-fg font-semibold' : 'pk-muted'}
                >
                  {line}
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
