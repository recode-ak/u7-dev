/** Кадр стека: «    at имя (файл:строка)». */
const FRAME = /^\s+at /;

/**
 * Ошибка для журнала: имя и место в коде, без текста — в нём бывают данные
 * человека. Текст стоит в начале стека и сам бывает похож на кадры, поэтому
 * сначала вырезается целиком.
 */
export const errorTrace = (
  error: unknown,
): { readonly error: string; readonly stack?: readonly string[] } => {
  if (!(error instanceof Error)) return { error: typeof error };
  const { name, message, stack = '' } = error;
  const frames = stack
    .replace(message, '')
    .split('\n')
    .filter((line) => FRAME.test(line))
    .map((line) => line.trim());
  return { error: name, stack: frames };
};
