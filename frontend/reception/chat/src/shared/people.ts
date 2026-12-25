const plural = new Intl.PluralRules('ru');

/** «2 человека», но «1 человек», «5 человек», «21 человек». */
export const people = (count: number): string =>
  `${count} ${plural.select(count) === 'few' ? 'человека' : 'человек'}`;
