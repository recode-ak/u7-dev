import type { SummaryBlockers } from '@u7-dev/ui';

/** Помеха строкой: где она и, если так, пометка. «Снята» точно не известно. */
export const blockerText = ({
  text,
  place,
  said,
  maybeCleared,
}: SummaryBlockers['shown'][number]): string =>
  [
    text,
    place === undefined ? '' : ` (${place})`,
    said === undefined ? '' : `, сказано ${said}`,
    maybeCleared ? ' — возможно, снята' : '',
  ].join('');
