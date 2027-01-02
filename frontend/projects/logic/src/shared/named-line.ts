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

/** Имя человека внутри состояния: длинное не оставило бы места самому делу. */
const PERSON = 20;
export const shortPerson = (name: string): string => clip(name, PERSON);

/** Имя и состояние; не помещаются — короче становится имя. */
export const namedLine = (name: string, step?: string, before = ''): string => {
  const after = step === undefined ? '' : ` — ${step}`;
  const room = LINE - before.length - after.length;
  return before + clip(name, room) + after;
};
