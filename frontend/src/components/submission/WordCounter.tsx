import React from 'react';
import { countWords } from '../../utils/submissionValidation';

interface WordCounterProps {
  text: string;
  maxWords: number;
}

export const WordCounter: React.FC<WordCounterProps> = ({ text, maxWords }) => {
  const words = countWords(text);
  const isOver = words > maxWords;

  return (
    <span
      className={`text-xs font-bold tabular-nums ${
        isOver ? 'text-red-400' : words >= maxWords - 3 ? 'text-amber-300' : 'text-neutral-400'
      }`}
    >
      {words} / {maxWords} words
    </span>
  );
};
