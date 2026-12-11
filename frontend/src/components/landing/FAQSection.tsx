import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

interface FAQSectionProps {
  setActiveTab?: (tab: string) => void;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  {
    id: 'q1',
    question: 'What is AI Agentathon?',
    answer:
      'A student hackathon organised by the Department of Artificial Intelligence and Data Science at Sri Eshwar College of Engineering. Teams build autonomous AI-agent solutions to organiser-defined challenges.',
  },
  {
    id: 'q2',
    question: 'How many people can be on a team?',
    answer:
      'Each team must have 3 to 5 members. Interdisciplinary teams across departments and academic years are welcome. Each participant must join one team only, and each team must nominate a lead.',
  },
  {
    id: 'q3',
    question: 'How do teams choose a problem statement?',
    answer:
      'There are six software problem statements (AIASW1–AIASW6). Each team chooses one statement to build and submit.',
  },
  {
    id: 'q4',
    question: 'What do we submit?',
    answer:
      'Submit a presentation, your team’s GitHub repository with commit history, and links to a working prototype or demo. At least two team members must appear as genuine contributors.',
  },
  {
    id: 'q5',
    question: 'How are submissions scored?',
    answer:
      'Presentation: 30 points; prototype and contribution: 30; innovation: 20; impact: 20 in our single-round judging.',
  },
  {
    id: 'q6',
    question: 'What is the entry fee?',
    answer:
      'Participants complete a ₹400 per person registration via Ticket9 and upload their payment proof screenshot in the Team Portal to unlock the official WhatsApp group.',
  },
  {
    id: 'q7',
    question: 'What should teams bring?',
    answer:
      'Bring a final presentation, full GitHub history, a deployed working software solution, and a note describing each member’s contribution.',
  },
  {
    id: 'q8',
    question: 'When and where is the final event?',
    answer:
      'The Grand Finale is hosted on-campus at Collab Space, AI Block with live agent testing, jury demos, results declaration, and prize distribution.',
  },
  {
    id: 'q9',
    question: 'How do we unlock the official WhatsApp group?',
    answer:
      'After teams complete the ₹400 per person Ticket9 registration and submit their payment proof screenshot in Team Portal, the official WhatsApp group join link unlocks immediately.',
  },
];

export const FAQSection: React.FC<FAQSectionProps> = ({ setActiveTab }) => {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const splitAt = Math.ceil(faqItems.length / 2);
  const columns = [faqItems.slice(0, splitAt), faqItems.slice(splitAt)];

  const toggleItem = (id: string) => {
    setExpandedItem((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="relative isolate scroll-mt-20 overflow-hidden border-t border-white/10 bg-[#060a0e] px-4 py-20 text-white sm:px-8 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(220,174,38,0.12),transparent_58%)]"
      />

      <div className="mx-auto max-w-7xl">
        <header className="mb-10 text-center sm:mb-12">
          <p className="mb-3 flex items-center justify-center gap-3 font-mono text-[0.62rem] font-bold uppercase tracking-[0.26em] text-gold-400">
            <span aria-hidden="true" className="h-px w-5 bg-gold-500" />
            Got questions?
            <span aria-hidden="true" className="h-px w-5 bg-gold-500" />
          </p>
          <h2
            className="flex items-center justify-center gap-1 text-5xl font-normal uppercase leading-none tracking-[-0.02em] sm:text-6xl"
            style={{ fontFamily: "'Milker', sans-serif" }}
          >
            <span>F</span>
            <img
              src="/images/agentathon-mark.svg"
              alt=""
              aria-hidden="true"
              className="h-[0.8em] w-[0.8em] object-contain"
            />
            <span>Q</span>
          </h2>
        </header>

        <div className="grid gap-2 sm:gap-3 lg:grid-cols-2 lg:gap-3">
          {columns.map((column, columnIndex) => (
            <div key={columnIndex} className="flex flex-col gap-2 sm:gap-3">
              {column.map((item, itemIndex) => {
                const itemNumber = columnIndex === 0 ? itemIndex + 1 : splitAt + itemIndex + 1;
                const isExpanded = expandedItem === item.id;
                const answerId = `faq-answer-${item.id}`;

                return (
                  <article
                    key={item.id}
                    className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                      isExpanded
                        ? 'border-gold-600/70 bg-gradient-to-br from-gold-950/25 to-[#060a0e]'
                        : 'border-white/10 bg-[#0b1118] hover:border-white/20'
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={answerId}
                        onClick={() => toggleItem(item.id)}
                        className="flex min-h-[50px] w-full items-center gap-4 px-4 py-3 text-left sm:min-h-[58px] sm:px-5"
                      >
                        <span className="w-5 shrink-0 font-mono text-[0.62rem] font-bold text-gold-400">
                          {String(itemNumber).padStart(2, '0')}
                        </span>
                        <span className="flex-1 text-sm font-bold leading-snug text-neutral-100 sm:text-[0.95rem]">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isExpanded
                              ? 'border-gold-400 bg-gold-400 text-[#060a0e]'
                              : 'border-white/15 text-neutral-300'
                          }`}
                        >
                          {isExpanded ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </span>
                      </button>
                    </h3>
                    <div
                      id={answerId}
                      aria-hidden={!isExpanded}
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
                        isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <p className="px-4 pb-4 pl-[3.25rem] text-justify text-sm leading-6 text-neutral-400 sm:px-5 sm:pb-5 sm:pl-[3.75rem]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-neutral-500">
          Still have questions?{' '}
          <button
            type="button"
            onClick={() => setActiveTab?.('contact')}
            className="inline-flex min-h-11 items-center font-bold text-gold-400 transition-colors hover:text-gold-200"
          >
            Contact the Agentathon team.
          </button>
        </p>
      </div>
    </section>
  );
};

export default FAQSection;
