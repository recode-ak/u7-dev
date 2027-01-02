const PAGE = 8;

/** Страница списка; пока человек смотрел, он мог стать короче — тогда последняя. */
export const pageOf = <Item>(
  all: readonly Item[],
  {
    page = 1,
    size = PAGE,
  }: { page?: number | undefined; size?: number | undefined } = {},
) => {
  const last = Math.max(1, Math.ceil(all.length / size));
  const shown = Math.min(page, last);
  return {
    items: all.slice((shown - 1) * size, shown * size),
    place: {
      ...(last === 1 ? {} : { page: shown }),
      ...(shown < last ? { more: true as const } : {}),
    },
  };
};
