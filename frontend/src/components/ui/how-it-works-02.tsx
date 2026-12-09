import { motion } from 'motion/react';
import {
  Code2,
  ExternalLink,
  FileUp,
  MessageSquare,
  ShieldCheck,
  Target,
} from 'lucide-react';

const steps = [
  {
    icon: Target,
    title: 'Take a Problem Statement',
    body: 'Lock one problem statement from the 4 Software or 2 Hardware tracks for your 3–4 member team.',
  },
  {
    icon: Code2,
    title: 'Work and Build',
    body: 'Design your AI agent, maintain genuine GitHub commits from at least two members, and build a working prototype.',
  },
  {
    icon: FileUp,
    title: 'Submission Form (Round 1)',
    body: 'Open Team Portal → Idea Submission & PPT and submit your PPT, GitHub repository URL, and demo link.',
  },
  {
    icon: ExternalLink,
    title: 'Redirect to Payment Portal (Round 2: ₹400 per person)',
    body: 'Shortlisted Round 2 finalists follow the payment link in Team Portal to complete the ₹400 per person registration.',
  },
  {
    icon: ShieldCheck,
    title: 'Add Screenshot of Payment Proof & Submit (Final)',
    body: 'Return to Idea Submission & PPT, upload your payment proof screenshot, and click Submit Final Proof.',
  },
  {
    icon: MessageSquare,
    title: 'Get WhatsApp Group Join Link',
    body: 'Immediately after clicking Submit Final Proof, the Official WhatsApp Group box unlocks with the Join WhatsApp Group ↗ link.',
  },
];

export default function HowItWorks02() {
  return (
    <section id="student-flow" className="scroll-mt-24 border-t border-white/10 bg-[#060a0e] py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-3 text-center"
        >
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-500">
            Student Flow
          </span>
          <h2
            className="text-balance font-bold tracking-tight text-white"
            style={{
              fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
              letterSpacing: '-0.03em',
              lineHeight: 1.08,
            }}
          >
            6 Steps from Problem Statement to Grand Finale
          </h2>
        </motion.div>

        <ol className="relative mt-14 flex flex-col gap-6 border-l border-dashed border-gold-600/50 pl-10 sm:pl-12">
          {steps.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{
                duration: 0.45,
                delay: i * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group relative"
            >
              <span className="absolute -left-[3.65rem] top-1 grid size-9 place-items-center rounded-full border border-gold-600/60 bg-[#060a0e] font-mono text-xs font-bold text-gold-400 shadow-sm transition-colors duration-300 group-hover:border-gold-500 group-hover:bg-[#dcae26] group-hover:text-[#060a0e] sm:-left-[4.15rem]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex items-start gap-3.5 rounded-xl border border-white/15 bg-[#060a0e] p-4 transition-all duration-300 group-hover:translate-x-1 group-hover:border-gold-600/70 sm:p-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#dcae26]/15 text-gold-400 transition-colors duration-300 group-hover:bg-[#dcae26] group-hover:text-white">
                  <s.icon className="size-4" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold tracking-tight text-white">
                    {s.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-400">{s.body}</p>
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
