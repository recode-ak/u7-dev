import type { DeedRow } from './deed-row';

const MARKS = {
  current: '',
  project: '📁 ',
  goal: '🎯 ',
  task: '📌 ',
} as const;

/** Строка дерева для примеров экранов: ступень и подпись — из остального. */
export const deedExample = (deed: Omit<DeedRow, 'level' | 'line'>): DeedRow => {
  const { kind, number, name, words, inside } = deed;
  const level = number.split('.').length;
  const said = [words, inside].filter((part) => part !== undefined);
  return {
    ...deed,
    level,
    line: `${number}${level === 1 ? '.' : ''} ${MARKS[kind]}${name}${
      said.length === 0 ? '' : ` — ${said.join(' · ')}`
    }`,
  };
};
