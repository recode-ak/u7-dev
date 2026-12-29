const SIGNS = new Intl.Segmenter('ru', { granularity: 'grapheme' });

/** Режет по целым знакам: эмодзи из нескольких кодов не рвётся. */
export const cut = (text: string, room: number): string => {
  if (text.length <= room) return text;
  let end = 0;
  for (const { index, segment } of SIGNS.segment(text)) {
    if (index + segment.length > room - 1) break;
    end = index + segment.length;
  }
  return `${text.slice(0, end).trimEnd()}…`;
};
