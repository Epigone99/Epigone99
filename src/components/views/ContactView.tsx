import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Radio, Send } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../../data/config';

export function ContactView() {
  const [copied, setCopied] = useState(false);
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored silently
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sender.trim() || !message.trim()) return;
    setSent(true);
    setSender('');
    setMessage('');
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-700/25 pb-3">
        <div>
          <span className="text-[10px] tracking-[0.2em] text-red-500/80 uppercase">
            COMMUNICATION // MODULE 05
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-zinc-100 uppercase text-glow">
            UPLINK // CONTACT
          </h2>
        </div>
        <span className="flex items-center gap-1.5 text-[11px] text-red-500">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          CANAL OUVERT
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-3">
          <div className="border border-red-700/25 bg-black/55 p-3.5 space-y-3">
            <div className="text-[11px] text-red-500/90 uppercase">DIRECT SIGNAL</div>
            <div className="flex items-center justify-between gap-2 border border-red-700/30 bg-black/70 px-3 py-2">
              <span className="flex items-center gap-2 text-xs text-zinc-200 truncate">
                <Mail className="w-3.5 h-3.5 text-red-500 shrink-0" />
                {PORTFOLIO_CONFIG.email}
              </span>
              <button
                type="button"
                onClick={copyEmail}
                className="ep-key flex items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-wider text-zinc-200 shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'COPIÉ' : 'COPIER'}
              </button>
            </div>
            <p className="text-[11px] text-zinc-300/70">
              Personnalise ton email, GitHub et LinkedIn dans{' '}
              <code className="text-red-500">src/data/config.ts</code>.
            </p>
          </div>

          <div className="border border-red-700/25 bg-black/55 p-3.5 space-y-2">
            <div className="text-[11px] text-red-500/90 uppercase">LIENS EXTERNES</div>
            <div className="flex flex-col gap-2">
              {[
                { label: 'GITHUB', href: PORTFOLIO_CONFIG.github },
                { label: 'LINKEDIN', href: PORTFOLIO_CONFIG.linkedin },
                { label: 'PLAYLIST IA_BEGINNER', href: PORTFOLIO_CONFIG.playlistUrl },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ep-key flex items-center justify-between px-3 py-2 text-xs tracking-wider text-zinc-200/90"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-red-500" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 border border-red-700/25 bg-black/55 p-3.5 space-y-3"
        >
          <div className="text-[11px] text-red-500/90 uppercase">TRANSMISSION RAPIDE</div>

          <label className="block space-y-1 text-[11px] text-zinc-300/80">
            <span>IDENTIFIANT / EMAIL</span>
            <input
              type="text"
              required
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="toi@domaine.com"
              className="w-full bg-black/75 border border-red-700/30 px-3 py-2 text-xs text-zinc-100 focus:border-red-700 focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-[11px] text-zinc-300/80">
            <span>MESSAGE</span>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Parlons d'un projet, d'un stage ou d'IA en C..."
              className="w-full bg-black/75 border border-red-700/30 px-3 py-2 text-xs text-zinc-100 focus:border-red-700 focus:outline-none resize-none"
            />
          </label>

          <div className="flex items-center justify-between gap-2">
            <button
              type="submit"
              className="ep-key ep-key-active flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              ENVOYER LE SIGNAL
            </button>
            {sent && (
              <span className="text-xs text-emerald-400">
                ✓ Signal enregistré localement (prêt à connecter à Formspree / Netlify Forms).
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
