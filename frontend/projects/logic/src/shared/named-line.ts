/** Длиннее кнопка обрезает сама, а вместе с концом строки — и состояние. */
const LINE = 64;

/** Имя и состояние; не помещаются — короче становится имя. */
export const namedLine = (name: string, step?: string, before = ''): string => {
  const after = step === undefined ? '' : ` — ${step}`;
  const room = LINE - before.length - after.length;
  const short =
    name.length <= room
      ? name
      : `${name
          .slice(0, room - 1)
          .replace(/[\uD800-\uDBFF]$/, '')
          .trimEnd()}…`;
  return before + short + after;
};
