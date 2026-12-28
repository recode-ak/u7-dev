/** Обычные слова приёмки: чаще всего больше сказать нечего. */
export const USUAL_WORDS = 'Проверено, всё работает.';

const WORDS = {
  name: 'words',
  meaning: {
    label: 'Слова приёмки',
    hint: `Что скажешь о готовом? Слова увидят все, и они останутся в истории. Своих слов нет — жми дальше, запишем «${USUAL_WORDS}»`,
  },
} as const;

// Решение о стадии спрашивает одно и то же на карточке стадии и в задаче.

export const ACCEPT_FIELDS = [WORDS] as const;

/** Проект на заказ: ещё и кто проверил. */
export const ACCEPT_ORDERED_FIELDS = [
  { name: 'basis', meaning: { label: 'Проверка', hint: 'Кто проверил?' } },
  WORDS,
] as const;

export const GIVE_BACK_FIELDS = [
  {
    name: 'words',
    meaning: {
      label: 'Что доделать',
      hint: 'Чего не хватает? Слова увидят все, и они останутся в истории.',
    },
  },
] as const;
