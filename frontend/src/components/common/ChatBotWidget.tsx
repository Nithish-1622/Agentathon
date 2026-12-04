import React from 'react';
import MorphOrb from '../ui/MorphOrb';
import { PROBLEMS_RELEASED } from '../../config/hackathon';

const getAssistantReply = (prompt: string): string => {
  const query = prompt.toLowerCase().trim();

  if (query.includes('problem') || query.includes('track') || query.includes('statement') || query.includes('theme')) {
    return PROBLEMS_RELEASED
      ? 'AI Agentathon has six problem statements: four software and two hardware. Each team chooses one statement; a maximum of 15 teams can lock each one.'
      : 'The six AI Agentathon problem statements (four software and two hardware) are scheduled to open on 18 December 2026. Each statement accepts up to 15 teams.';
  }

  if (query.includes('register') || query.includes('sign up') || query.includes('join') || query.includes('participate')) {
    return 'Teams have 3 or 4 members, nominate one team lead, and choose one problem statement. At least two members must contribute commits to the team GitHub repository.';
  }

  if (query.includes('date') || query.includes('schedule') || query.includes('timeline') || query.includes('when') || query.includes('deadline')) {
    return 'Problem statements open 18 December 2026; Round 1 submissions are due 11 January 2027; finalists are announced 21 January. Round 2 is 28 January 2027, 9:30 AM–5:00 PM at Collab Space.';
  }

  if (query.includes('team') || query.includes('eligibility') || query.includes('size') || query.includes('member')) {
    return 'Each team must have 3 or 4 students. Interdisciplinary teams across departments and years are welcome; each person may join only one team. Nominate a lead, and ensure at least two members have genuine repository commits.';
  }

  if (query.includes('prize') || query.includes('award') || query.includes('reward') || query.includes('cash')) {
    return 'AI Agentathon prizes are ₹20,000 for first place, ₹10,000 for second, and ₹5,000 for third. Selected Round 2 teams pay a ₹400 entry fee; whether it is per team or per participant is still to be confirmed.';
  }

  if (query.includes('college') || query.includes('venue') || query.includes('location') || query.includes('where')) {
    return 'AI Agentathon is organised by the Department of Artificial Intelligence and Data Science at Sri Eshwar College of Engineering. The Round 2 venue is Collab Space.';
  }

  if (query.includes('agentic') || query.includes('engineering') || query.includes('agent')) {
    return 'Agentic engineering builds AI systems that can understand a goal, plan steps, use tools, observe results, and adapt, with people kept in control. AI Agentathon challenges teams to apply this approach to real problems.';
  }

  if (query.includes('submit') || query.includes('presentation') || query.includes('github') || query.includes('prototype')) {
    return 'Round 1 requires a presentation, a GitHub repository with commit history, and a working prototype/demo or screenshots. At least two team members must appear as genuine contributors.';
  }

  if (query.includes('rule') || query.includes('guideline') || query.includes('original')) {
    return 'Work must be original. Open-source libraries, public APIs, pre-trained models, and AI coding assistants are allowed with attribution; every team member must be able to explain their work. Plagiarism or falsified contributions lead to disqualification.';
  }

  if (query.includes('contact') || query.includes('support') || query.includes('help') || query.includes('email')) {
    return 'For help with AI Agentathon registration or event details, contact a student coordinator or send a message through the Contact section.';
  }

  if (query.includes('hi') || query.includes('hello') || query.includes('hey')) {
    return 'Hello! I can help with AI Agentathon team rules, problem statements, submissions, dates, prizes, and venue information.';
  }

  return 'I can help with AI Agentathon team rules, problem statements, event dates, submissions, prizes, and venue details. Try asking about one of these topics.';
};

export const ChatBotWidget: React.FC = () => (
  <MorphOrb onSubmit={getAssistantReply} minThinkMs={3200} />
);

export default ChatBotWidget;
