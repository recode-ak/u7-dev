type Due = { readonly due?: string | undefined };

/** Дни ГГГГ-ММ-ДД сравнимы как строки; без срока — после любого срока. */
const NO_DUE = '~';

/** Ближайший срок первым. */
export const byDue = ({ due: a = NO_DUE }: Due, { due: b = NO_DUE }: Due) =>
  a === b ? 0 : a < b ? -1 : 1;
