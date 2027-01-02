/** По знаку видно, цель это или задача. */
export const GOAL_MARK = '🎯 ';
export const TASK_MARK = '📌 ';

/** Длиннее кнопка обрезает сама, а вместе с концом строки — и состояние. */
const LINE = 64;

/** Влезает — целиком, нет — начало и «…»; места нет совсем — один «…». */
const clip = (text: string, room: number): string =>
  text.length <= room
    ? text
    : `${text
        .slice(0, Math.max(0, room - 1))
        .replace(/[\uD800-\uDBFF]$/, '')
        .trimEnd()}…`;

/** Имя человека или места после дела: длинное не оставило бы места ему самому. */
const AFTER = 20;
export const shortName = (name: string): string => clip(name, AFTER);

/** Имя и состояние; не помещаются — короче становится имя. */
export const namedLine = (name: string, step?: string, before = ''): string => {
  const after = step === undefined ? '' : ` — ${step}`;
  const room = LINE - before.length - after.length;
  return before + clip(name, room) + after;
};
