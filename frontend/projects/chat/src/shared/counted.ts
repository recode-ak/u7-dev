import type { ViewOption } from 'dmg-ui/chat-ui';

/** Сколько там — на самой кнопке: видно, стоит ли открывать. */
export const counted = (
  options: readonly ViewOption[],
  name: string,
  count: number | undefined,
): readonly ViewOption[] =>
  count === undefined
    ? options
    : options.map((option) =>
        option.kind === 'action' && option.name === name
          ? { ...option, label: `${option.label} · ${count}` }
          : option,
      );
