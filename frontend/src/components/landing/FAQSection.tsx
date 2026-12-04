import React from 'react';
import HabitFaqSection, { type FaqSectionData } from '../ui/habit-faq-scroller';

interface FAQSectionProps {
  setActiveTab?: (tab: string) => void;
}

const faqData: FaqSectionData = {
  mainTitle: 'Frequently Asked Questions',
  mainSubtitle:
    'Everything you need to know about team formation, problem statements, Round 1 free entry, and the Round 2 Grand Finale.',
  rows: [
    {
      id: 'row1',
      speed: '55s',
      direction: 'left',
      faqItems: [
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
            'Each team must have 3 or 4 members. Interdisciplinary teams across departments and academic years are welcome. Each person may join one team only, and each team must nominate a lead.',
        },
        {
          id: 'q3',
          question: 'How do teams choose a problem statement?',
          answer:
            'There are six statements: four software (AIASW1–AIASW4) and two hardware (AIAHW1–AIAHW2). Each team locks one statement, with up to 15 teams per statement.',
        },
      ],
    },
    {
      id: 'row2',
      speed: '48s',
      direction: 'right',
      faqItems: [
        {
          id: 'q4',
          question: 'What do we submit for Round 1?',
          answer:
            'Submit a presentation, your team’s GitHub repository with commit history, and links to a working prototype or demo. At least two team members must appear as genuine contributors.',
        },
        {
          id: 'q5',
          question: 'How are Round 1 submissions scored?',
          answer:
            'Presentation: 30 points; prototype and contribution: 30; innovation: 20; impact: 20. The top five teams for each problem statement advance to Round 2.',
        },
        {
          id: 'q6',
          question: 'What is the finalist entry fee?',
          answer:
            'Round 1 is completely free for all teams. Shortlisted Round 2 finalist teams complete a ₹400 registration via Ticket9 and upload their payment proof screenshot to unlock the WhatsApp group.',
        },
      ],
    },
    {
      id: 'row3',
      speed: '62s',
      direction: 'left',
      faqItems: [
        {
          id: 'q7',
          question: 'What should finalists bring?',
          answer:
            'Bring a final presentation, full GitHub history, and a note describing each member’s contribution. Software teams need a deployed website; hardware teams need a working simulation or demo video.',
        },
        {
          id: 'q8',
          question: 'When and where is the final event?',
          answer:
            'The Grand Finale is hosted on-campus at Collab Space with live agent testing, jury demos, results declaration, and prize distribution.',
        },
        {
          id: 'q9',
          question: 'How do we unlock the official WhatsApp group?',
          answer:
            'After Round 2 finalists complete the ₹400 Ticket9 registration and submit their payment proof screenshot in Team Portal, the official WhatsApp group join link unlocks immediately.',
        },
      ],
    },
  ],
};

export const FAQSection: React.FC<FAQSectionProps> = () => {
  return (
    <section
      id="faq"
      className="flex scroll-mt-20 items-center justify-center border-t border-white/10 bg-black py-20 text-white sm:py-24"
    >
      <HabitFaqSection data={faqData} />
    </section>
  );
};
