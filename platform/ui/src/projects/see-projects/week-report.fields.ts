import * as v from 'valibot';
import { SummaryBlockers } from './summary-blockers.fields';

const Goals = v.object({
  accepted: v.pipe(v.number(), v.description('Сколько приняли люди')),
  done: v.pipe(
    v.number(),
    v.description('Сколько выполнило приложение, без приёмки'),
  ),
  total: v.pipe(v.number(), v.description('Сколько всего')),
});

/** Где дело стоит к концу недели. */
const Standing = {
  due: v.pipe(v.optional(v.string()), v.description('Срок, словами')),
  goals: v.optional(Goals),
};

/** Проект в итоге недели компании: начало его рассказа, помехи и счёт. */
const WeekRow = v.object({
  name: v.pipe(v.string(), v.description('Проект или цель')),
  brief: v.pipe(
    v.optional(v.string()),
    v.description('Начало рассказа, до 200 знаков; нет — рассказа не было'),
  ),
  blockers: SummaryBlockers,
  ...Standing,
});

export type WeekRow = v.InferOutput<typeof WeekRow>;

/** Итог недели: рассказ о проекте или строки о проектах компании. */
export const WeekReport = v.object({
  text: v.pipe(
    v.optional(v.string()),
    v.description(
      'Что сделано, а не принято; бывает по строке на день; у компании обычно нет',
    ),
  ),
  made: v.pipe(
    v.picklist(['retold', 'asIs']),
    v.description(
      'Есть пересказ модели, её же итоги дней подряд — тоже; или слова как есть',
    ),
  ),
  blockers: SummaryBlockers,
  ...Standing,
  rows: v.pipe(
    v.array(WeekRow),
    v.description('Проекты компании; сперва те, где что-то мешает'),
  ),
  moreRows: v.pipe(v.number(), v.description('Сколько проектов не показано')),
  other: v.pipe(
    v.optional(
      v.object({
        count: v.pipe(v.number(), v.description('Сколько записей')),
        blockers: SummaryBlockers,
      }),
    ),
    v.description('Записи мимо этих проектов; нет — всё в строках'),
  ),
  missed: v.pipe(v.number(), v.description('Сколько записей не вошло')),
});

export type WeekReport = v.InferOutput<typeof WeekReport>;

const NONE: SummaryBlockers = { shown: [], more: 0 };
const BANK: SummaryBlockers = {
  shown: [{ text: 'нет договора с банком', maybeCleared: false }],
  more: 0,
};

/** Итоги недели для примеров экрана и сообщения. */
export const WEEK_EXAMPLES = {
  company: {
    made: 'retold',
    blockers: NONE,
    rows: [
      {
        name: 'Сайт пекарни',
        brief: 'Корзина считает сумму, форма отправляет заказ.',
        blockers: BANK,
        due: '1 февраля',
        goals: { accepted: 1, done: 0, total: 3 },
      },
      {
        name: 'Бот компании',
        brief: 'Бот показывает вложенные цели и итоги дней.',
        blockers: NONE,
        goals: { accepted: 4, done: 0, total: 5 },
      },
    ],
    moreRows: 0,
    other: { count: 2, blockers: NONE },
    missed: 0,
  },
  project: {
    text: 'Форма отправляет заказ. Оплата ещё не выпущена.\n30 декабря: Корзина считает сумму.',
    made: 'retold',
    blockers: BANK,
    due: '1 февраля',
    goals: { accepted: 1, done: 0, total: 3 },
    rows: [],
    moreRows: 0,
    missed: 1,
  },
} satisfies Record<string, WeekReport>;

/** Помеха, о которой с прошлых недель молчат. */
export const CARRIED_EXAMPLE = {
  shown: [
    {
      text: 'нет договора с банком',
      place: 'Сайт пекарни',
      said: '24 декабря',
      maybeCleared: false,
    },
  ],
  more: 0,
} satisfies SummaryBlockers;
