import React from 'react';

export interface FaqItemData {
  id: string;
  question: string;
  answer: string;
}

export interface FaqRowData {
  id: string;
  speed?: string;
  direction?: 'left' | 'right';
  faqItems: FaqItemData[];
}

export interface FaqSectionData {
  mainTitle: string;
  mainSubtitle: string;
  rows: FaqRowData[];
}

interface FaqCardProps {
  question: string;
  answer: string;
}

export const FaqCard: React.FC<FaqCardProps> = ({ question, answer }) => {
  return (
    <div className="flex w-80 sm:w-96 flex-shrink-0 flex-col items-start gap-3 rounded-xl border border-white/15 bg-[#060a0e] p-6 shadow-lg transition-colors duration-300 hover:border-gold-600/70 faq-card">
      <h3 className="text-lg sm:text-xl font-bold leading-snug text-white faq-title">
        {question}
      </h3>
      <p className="text-sm sm:text-base leading-relaxed text-neutral-300 faq-answer">
        {answer}
      </p>
    </div>
  );
};

interface HorizontalScrollerProps {
  children: React.ReactNode;
  speed?: string;
  direction?: 'left' | 'right';
}

export const HorizontalScroller: React.FC<HorizontalScrollerProps> = ({
  children,
  speed = '40s',
  direction = 'left',
}) => {
  const animationClass =
    direction === 'right' ? 'animate-scroll-horizontal-reverse' : 'animate-scroll-horizontal';

  const style = { '--scroll-duration': speed } as React.CSSProperties;

  return (
    <div className="group relative w-full overflow-hidden scroller-mask">
      <div
        className={`flex w-max ${animationClass} group-hover:[animation-play-state:paused]`}
        style={style}
      >
        <div className="flex flex-shrink-0 items-stretch justify-center gap-6 px-3 sm:gap-8 sm:px-4">
          {children}
        </div>
        {/* Duplicate for seamless loop */}
        <div
          className="flex flex-shrink-0 items-stretch justify-center gap-6 px-3 sm:gap-8 sm:px-4"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
    </div>
  );
};

interface FaqSectionProps {
  data: FaqSectionData;
}

const FaqSection: React.FC<FaqSectionProps> = ({ data }) => {
  return (
    <div className="relative flex w-full max-w-7xl flex-col items-center gap-12 px-4 py-6 sm:px-8">
      <div className="z-10 flex max-w-2xl flex-col items-center gap-4 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-500">
          FAQ
        </span>
        <h2
          className="text-3xl font-bold leading-tight text-white sm:text-5xl"
          style={{ opacity: 0, animation: 'fadeInUp 0.7s ease-out 0.15s forwards' }}
        >
          {data.mainTitle}
        </h2>
        <p
          className="text-sm text-neutral-300 sm:text-base"
          style={{ opacity: 0, animation: 'fadeInUp 0.7s ease-out 0.3s forwards' }}
        >
          {data.mainSubtitle}
        </p>
      </div>

      <div className="z-10 flex w-full flex-col gap-6 sm:gap-8">
        {data.rows.map((row) => (
          <HorizontalScroller key={row.id} speed={row.speed} direction={row.direction}>
            {row.faqItems.map((item) => (
              <FaqCard key={item.id} question={item.question} answer={item.answer} />
            ))}
          </HorizontalScroller>
        ))}
      </div>
    </div>
  );
};

export default FaqSection;
