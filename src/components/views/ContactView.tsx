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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pk-border pb-3">
        <div>
          <span className="text-[10px] tracking-[0.2em] pk-muted uppercase">
            COMMUNICATION // MODULE 05
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider pk-fg uppercase text-glow">
            UPLINK // CONTACT
          </h2>
        </div>
        <span className="flex items-center gap-1.5 text-[11px] pk-accent">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          CANAL OUVERT
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-3">
          <div className="pk-surface p-3.5 space-y-3">
            <div className="text-[11px] pk-accent uppercase">DIRECT SIGNAL</div>
            <div className="flex items-center justify-between gap-2 pk-surface-code px-3 py-2">
              <span className="flex items-center gap-2 text-xs pk-fg truncate">
                <Mail className="w-3.5 h-3.5 pk-accent shrink-0" />
                {PORTFOLIO_CONFIG.email}
              </span>
              <button
                type="button"
                onClick={copyEmail}
                className="ep-key flex items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-wider pk-fg shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'COPIÉ' : 'COPIER'}
              </button>
            </div>
          </div>

          <div className="pk-surface p-3.5 space-y-2">
            <div className="text-[11px] pk-accent uppercase">LIENS EXTERNES</div>
            <div className="flex flex-col gap-2">
              {[
                { label: `GITHUB (${PORTFOLIO_CONFIG.githubHandle})`, href: PORTFOLIO_CONFIG.github },
                { label: 'LINKEDIN (Baptiste Repaux)', href: PORTFOLIO_CONFIG.linkedin },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ep-key flex items-center justify-between px-3 py-2 text-xs tracking-wider pk-fg"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 pk-accent" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 pk-surface p-3.5 space-y-3">
          <div className="text-[11px] pk-accent uppercase">TRANSMISSION RAPIDE</div>

          <label className="block space-y-1 text-[11px] pk-muted">
            <span>IDENTIFIANT / EMAIL</span>
            <input
              type="text"
              required
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="toi@domaine.com"
              className="pk-input w-full px-3 py-2 text-xs"
            />
          </label>

          <label className="block space-y-1 text-[11px] pk-muted">
            <span>MESSAGE</span>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Votre message..."
              className="pk-input w-full px-3 py-2 text-xs resize-none"
            />
          </label>

          <div className="flex items-center justify-between gap-2">
            <button
              type="submit"
              className="ep-key ep-key-active flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              ENVOYER
            </button>
            {sent && (
              <span className="text-xs text-emerald-400">
                ✓ Message enregistré.
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
