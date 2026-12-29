import type { SummaryBlockers } from '@u7-dev/ui';

/** Помеха строкой: где она и, если так, пометка. «Снята» точно не известно. */
export const blockerText = ({
  text,
  place,
  maybeCleared,
}: SummaryBlockers['shown'][number]): string =>
  [
    text,
    place === undefined ? '' : ` (${place})`,
    maybeCleared ? ' — возможно, снята' : '',
  ].join('');
