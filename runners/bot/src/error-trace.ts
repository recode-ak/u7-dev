/** Кадр стека: «    at имя (файл:строка)». */
const FRAME = /^\s+at /;
/** Код отказа: константа договора, данных в ней нет. */
const CODE = /^[A-Z][A-Z_]*$/;

const codeOf = (cause: unknown): string | undefined => {
  if (typeof cause !== 'object' || cause === null) return undefined;
  const code = 'code' in cause ? cause.code : undefined;
  return typeof code === 'string' && CODE.test(code) ? code : undefined;
};

/**
 * Ошибка для журнала: имя, код отказа из причины и место в коде, без текста — в нём бывают данные
 * человека. Текст стоит в начале стека и сам бывает похож на кадры, поэтому
 * сначала вырезается целиком.
 */
export const errorTrace = (
  error: unknown,
): {
  readonly error: string;
  readonly code?: string;
  readonly stack?: readonly string[];
} => {
  if (!(error instanceof Error)) return { error: typeof error };
  const { name, message, stack = '' } = error;
  const frames = stack
    .replace(message, '')
    .split('\n')
    .filter((line) => FRAME.test(line))
    .map((line) => line.trim());
  const code = codeOf(error.cause);
  return {
    error: name,
    ...(code === undefined ? {} : { code }),
    stack: frames,
  };
};
