const PAGE = 8;

/** Страница списка; пока человек смотрел, он мог стать короче — тогда последняя. */
export const pageOf = <Item>(all: readonly Item[], page = 1) => {
  const last = Math.max(1, Math.ceil(all.length / PAGE));
  const shown = Math.min(page, last);
  return {
    items: all.slice((shown - 1) * PAGE, shown * PAGE),
    place: {
      ...(last === 1 ? {} : { page: shown }),
      ...(shown < last ? { more: true as const } : {}),
    },
  };
};
