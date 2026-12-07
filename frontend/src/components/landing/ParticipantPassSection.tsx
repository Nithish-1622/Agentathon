import { useRef, useState, type FormEvent } from 'react';
import { toPng } from 'html-to-image';
import { Download } from 'lucide-react';
import EngravedTicket from '../ui/engraved-ticket';

const TEAM_NAME_PATTERN = /^[A-Za-z0-9 .,!'-]+$/;

export const ParticipantPassSection = () => {
  const [participantName, setParticipantName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState('');
  const ticketRef = useRef<HTMLDivElement>(null);

  const normalizedName = participantName.trim();
  const normalizedTeamName = teamName.trim();
  const hasValidDetails =
    normalizedName.length > 0 &&
    normalizedTeamName.length > 0 &&
    TEAM_NAME_PATTERN.test(normalizedTeamName);

  const handleDownload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasValidDetails || !ticketRef.current || isDownloading) return;

    setError('');
    setIsDownloading(true);
    try {
      const ticketImage = await toPng(ticketRef.current, { pixelRatio: 3, skipFonts: true });
      const downloadLink = document.createElement('a');
      const teamSlug = normalizedTeamName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      downloadLink.download = `agentathon-${teamSlug || 'team'}-pass.png`;
      downloadLink.href = ticketImage;
      downloadLink.click();
      downloadLink.remove();
    } catch (downloadError) {
      console.error('Unable to generate the participant pass image.', downloadError);
      setError('The pass could not be generated. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section
      id="pass"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-red-500/20 bg-[#050505] px-4 py-20 text-white sm:px-8 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(185,28,28,0.18),transparent_58%)]"
      />

      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-4 font-mono text-[0.65rem] font-bold uppercase tracking-[0.28em] text-red-500">
            — AI AGENTATHON 2027 · PARTICIPANT PASS —
          </p>
          <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-6xl">
            Get your <span className="text-red-600">hacker pass</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-neutral-400 sm:text-base">
            Add your name and team name to create a keepsake pass. No photo upload or account is
            needed; your details stay in this browser.
          </p>
          <p className="mx-auto mt-5 max-w-xl rounded-xl border border-red-900/60 bg-red-950/10 px-4 py-3 text-xs leading-5 text-neutral-400">
            This pass is a keepsake and does not replace event registration.
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
          <form
            onSubmit={handleDownload}
            className="rounded-2xl border border-white/10 border-t-red-600/70 bg-black/70 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.4)] sm:p-7"
          >
            <label htmlFor="pass-participant-name" className="mb-2 block font-mono text-[0.65rem] font-bold uppercase tracking-[0.2em] text-red-500">
              // Your name
            </label>
            <input
              id="pass-participant-name"
              autoComplete="name"
              maxLength={48}
              required
              value={participantName}
              onChange={(event) => setParticipantName(event.target.value)}
              placeholder="Enter your name"
              className="mb-6 h-12 w-full rounded-lg border border-white/15 bg-black px-4 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
            />

            <label htmlFor="pass-team-name" className="mb-2 block font-mono text-[0.65rem] font-bold uppercase tracking-[0.2em] text-red-500">
              // Team name
            </label>
            <input
              id="pass-team-name"
              autoComplete="organization"
              maxLength={28}
              pattern="[A-Za-z0-9 .,!'\-]+"
              required
              value={teamName}
              onChange={(event) => setTeamName(event.target.value)}
              placeholder="Enter your team name"
              aria-describedby="pass-team-name-help"
              aria-invalid={Boolean(normalizedTeamName) && !TEAM_NAME_PATTERN.test(normalizedTeamName)}
              className="h-12 w-full rounded-lg border border-white/15 bg-black px-4 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
            />
            <p id="pass-team-name-help" className="mt-2 text-xs leading-5 text-neutral-500">
              The ticket lettering supports A–Z, 0–9, spaces, apostrophes, periods, commas, !, ?, and -.
            </p>

            <button
              type="submit"
              disabled={!hasValidDetails || isDownloading}
              className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-red-600 to-red-500 px-5 text-sm font-black uppercase tracking-wider text-white shadow-[0_10px_30px_rgba(220,38,38,0.22)] transition hover:from-red-500 hover:to-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isDownloading ? 'Preparing pass…' : 'Download pass'}
              {!isDownloading && <Download aria-hidden="true" className="h-4 w-4" />}
            </button>
            {error && (
              <p role="alert" className="mt-3 text-sm text-red-300">
                {error}
              </p>
            )}
          </form>

          <div className="min-w-0">
            <p className="mb-3 flex items-center gap-2 font-mono text-[0.65rem] font-bold uppercase tracking-[0.2em] text-red-500">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]" />
              Live preview
            </p>
            <div
              ref={ticketRef}
              className="rounded-xl border border-white/10 bg-[#0e0b0b] p-3 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-5"
            >
              <EngravedTicket
                word={normalizedTeamName || 'YOUR TEAM'}
                variant="crimson"
                tagline="AI AGENTATHON 2027"
                quote={normalizedName || 'PARTICIPANT NAME'}
                body={
                  normalizedName
                    ? `${normalizedName} · ${normalizedTeamName || 'Your team'} · AI Agentathon 2027`
                    : 'A participant pass for AI Agentathon 2027. Not an event entry ticket.'
                }
                notes={'TEAM PASS\n2027'}
                code={`${normalizedTeamName || 'TEAM'}-${normalizedName || 'PARTICIPANT'}`}
                width="100%"
                className="mx-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ParticipantPassSection;
