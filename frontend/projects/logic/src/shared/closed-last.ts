type Closable = { readonly state: 'open' | 'completed' | 'stopped' };

/** Закрытые — вниз; среди открытых и среди закрытых порядок прежний. */
export const closedLast = <C extends Closable>(items: readonly C[]) => [
  ...items.filter(({ state }) => state === 'open'),
  ...items.filter(({ state }) => state !== 'open'),
];
