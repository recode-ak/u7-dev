import * as v from 'valibot';
import { Deeds } from './deeds.fields';
import { GoalCount } from './goal-count.fields';
import { SummaryBlockers } from './summary-blockers.fields';

/** Где дело стоит к концу недели. */
const Standing = {
  due: v.pipe(v.optional(v.string()), v.description('Срок, словами')),
  goals: v.optional(GoalCount),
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

/** Итог недели: из дел, рассказом о проекте или строками о проектах компании. */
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
  deeds: v.pipe(
    v.optional(Deeds),
    v.description(
      'Дела; у компании — проекты и её «Текущие». Есть — строк `rows` нет',
    ),
  ),
  quiet: v.pipe(
    v.optional(v.literal(true)),
    v.description('За неделю ничего не двигалось; дела говорят, что стоит'),
  ),
  rowless: v.pipe(
    v.optional(v.literal(true)),
    v.description(
      'Ни одного проекта, а тихой неделю polis не назвал: её могли не собрать',
    ),
  ),
  totals: v.pipe(
    v.optional(
      v.object({
        accepted: v.optional(v.number()),
        submitted: v.optional(v.number()),
      }),
    ),
    v.description(
      'Сколько целей компании приняли за неделю и сколько ждёт приёмки, вместе с непоказанными',
    ),
  ),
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
  /** Из дел: проекты компании, и те, где ничего не двигалось. */
  companyDeeds: {
    made: 'asIs',
    blockers: NONE,
    rows: [],
    moreRows: 0,
    other: { count: 2, blockers: NONE },
    missed: 0,
    totals: { accepted: 1, submitted: 2 },
    deeds: {
      projects: [
        {
          name: 'Сайт пекарни',
          groups: [
            {
              step: 'submitted',
              goals: [{ name: 'Опора' }, { name: 'Касса' }],
              total: 2,
            },
            { step: 'accepted', goals: [{ name: 'Меню' }], total: 1 },
            {
              step: 'started',
              goals: [{ name: 'Корзина', due: '15 января' }],
              total: 1,
            },
            {
              step: 'started',
              silent: true,
              goals: [{ name: 'Форма заказа' }, { name: 'Доставка' }],
              total: 2,
            },
            { step: 'next', goals: [{ name: 'Отзывы' }], total: 1 },
          ],
          moreGoals: 2,
          steps: [
            { step: 'submitted', count: 2 },
            { step: 'accepted', count: 1 },
            { step: 'started', count: 5 },
            { step: 'next', count: 1 },
          ],
          current: {
            goals: [
              {
                step: 'started',
                silent: true,
                name: 'Переезд на новый домен',
              },
            ],
            tasks: { done: 2, left: 3 },
            records: { count: 20, more: 0 },
          },
          blockers: 7,
        },
        {
          name: 'Карта приложений',
          state: { step: 'started' },
          silent: true,
          tasks: { done: 1, total: 4, today: 0 },
          due: '15 января',
        },
        { name: 'Учёт смен', state: { step: 'started' }, noted: 5 },
        { name: 'Школа', brief: 'Уроки открываются в браузере.' },
        { name: 'Архив', nothing: 'open' },
        { name: 'Склад', nothing: 'goals' },
      ],
      moreProjects: 2,
      current: {
        goals: [{ step: 'started', name: 'Новый договор', due: '10 января' }],
        records: { count: 4, more: 0 },
      },
    },
  },
  projectDeeds: {
    made: 'asIs',
    blockers: NONE,
    due: '1 февраля',
    goals: { accepted: 5, done: 0, total: 9 },
    rows: [],
    moreRows: 0,
    missed: 0,
    deeds: {
      groups: [
        { step: 'submitted', goals: [{ name: 'Опора' }] },
        { step: 'accepted', goals: [{ name: 'Приёмная' }] },
        {
          step: 'started',
          goals: [
            {
              name: 'Код-ревью и парное программирование',
              tasks: { done: 3, total: 9, today: 3 },
              due: '15 января',
            },
            { name: 'Итоги дня и недели', silent: true },
          ],
        },
        { step: 'next', goals: [{ name: 'Досье студента' }] },
        { earlier: true, goals: [{ name: 'Мои задачи' }] },
      ],
      blockers: {
        shown: [
          {
            text: 'ждём утверждения экрана пары',
            place: 'Код-ревью и парное программирование',
            said: '1 января',
          },
        ],
        more: 0,
      },
      records: {
        count: 20,
        topic: 'Проверки на отдельной копии проекта',
        more: 15,
        apart: true,
      },
    },
  },
  goalDeeds: {
    made: 'asIs',
    blockers: NONE,
    due: '15 января',
    rows: [],
    moreRows: 0,
    missed: 0,
    deeds: {
      state: { step: 'started', people: [{ name: 'Данияр' }] },
      tasks: {
        done: [
          { text: 'Бот читает пул-реквест', by: 'person', name: 'Данияр' },
          { text: 'Позвать на код-ревью', by: 'agent', name: 'Данияр' },
          { text: 'Убрать старый стенд', by: 'agent' },
        ],
        open: [
          { text: 'Работа в паре', by: 'agent' },
          { text: 'Короткая оценка', by: 'agent' },
          { text: 'Экран пары', by: 'agent' },
          { text: 'Напоминания', by: 'agent' },
          { text: 'Проверить на двух парах', by: 'agent' },
          { text: 'Описать порядок', by: 'agent' },
        ],
        left: 6,
      },
      blockers: {
        shown: [{ text: 'ждём утверждения экрана пары', said: '1 января' }],
        more: 0,
      },
      records: { count: 4, topic: 'Вид итогов', more: 2 },
    },
  },
  quietDeeds: {
    made: 'asIs',
    blockers: NONE,
    rows: [],
    moreRows: 0,
    missed: 0,
    quiet: true,
    deeds: {
      groups: [
        { step: 'submitted', goals: [{ name: 'Опора' }] },
        { step: 'next', goals: [{ name: 'Досье студента' }] },
      ],
      current: { tasks: { done: 0, left: 3 } },
    },
  },
  /** Строк нет, но и «тихой» её polis не назвал. */
  rowless: {
    made: 'asIs',
    blockers: NONE,
    rows: [],
    moreRows: 0,
    missed: 0,
    rowless: true,
    deeds: { current: { records: { count: 4, more: 0 } } },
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
