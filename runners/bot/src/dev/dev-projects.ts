import type { AppEnv } from '@u7-dev/assembly';
import type { Timestamp } from 'dmg-core';
import type { DevGoal } from './dev-goals.types';

type Examples = Extract<AppEnv['openPolis'], { companies: unknown }>;

/** Выдуманы, как и сами проекты. */
export const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
export const OWN = '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** Полдень вчерашнего дня в Уральске: запись целиком внутри «вчера». */
const yesterdayNoon = (now: Timestamp): Timestamp =>
  Temporal.Instant.fromEpochMilliseconds(now)
    .toZonedDateTimeISO('Asia/Oral')
    .subtract({ days: 1 })
    .withPlainTime('12:00').epochMilliseconds;

const isoDay = (at: Timestamp) => new Date(at).toISOString().slice(0, 10);

type Whose = {
  readonly polisId: string;
  readonly leader: string;
  readonly member: string;
};

/**
 * Учебные проекты: заказ с работой вчера и только что и свой, к которому ещё
 * не приступали. Дни считаются от запуска: после полуночи бота перезапускают.
 */
export const devProjects = (
  { polisId, leader, member }: Whose,
  now: Timestamp,
): NonNullable<Examples['projects']> => [
  {
    projectId: BAKERY,
    polisId,
    name: 'Сайт пекарни',
    result: 'Заказы приходят с сайта, а не теряются в переписке.',
    customer: 'Пекарня',
    manager: member,
    due: isoDay(now + 60 * DAY),
    since: now - 20 * DAY,
    work: [
      {
        workId: '3c0a8a4e-52f1-4f57-9a0c-6d1f0b7e2a01',
        person: member,
        at: yesterdayNoon(now),
        minutes: 45,
        topic: 'Оплата',
        phrase: 'Сравнили три способа принимать оплату.',
        blocker: 'Ждём договор с банком.',
      },
      {
        workId: '3c0a8a4e-52f1-4f57-9a0c-6d1f0b7e2a02',
        person: leader,
        at: now - 10 * MINUTE,
        minutes: 5,
        topic: 'Форма заказа',
        phrase: 'Продавец теперь видит время, к которому испечь.',
      },
    ],
  },
  {
    projectId: OWN,
    polisId,
    name: 'Бот компании',
    result: 'Люди приходят к нам через бота.',
    manager: leader,
    since: now - DAY,
  },
];

/** Цели «Сайта пекарни»: принята, идёт со своими внутри, впереди и две сданы. */
export const devGoals = (now: Timestamp): readonly DevGoal[] => [
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f01',
    name: 'Форма заказа',
    result: 'Покупатель заказывает хлеб с телефона.',
    check: 'Заказать булку и увидеть заказ у продавца.',
    step: 'accepted',
  },
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f02',
    name: 'Оплата',
    result: 'Заказ оплачивают сразу.',
    check: 'Оплатить заказ картой.',
    due: isoDay(now + 14 * DAY),
    step: 'started',
    goals: [
      {
        projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f21',
        name: 'Договор с банком',
        result: 'Банк принимает оплату.',
        step: 'submitted',
      },
      {
        projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f22',
        name: 'Возврат денег',
        result: 'Деньги за отменённый заказ возвращаются.',
        step: 'next',
      },
    ],
  },
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f03',
    name: 'Доставка',
    result: 'Курьер видит адрес.',
    check: 'Открыть заказ у курьера.',
    step: 'next',
  },
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f04',
    name: 'Чек',
    result: 'Покупателю приходит чек.',
    check: 'Оплатить булку и найти чек в почте.',
    step: 'submitted',
  },
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f05',
    name: 'Отзывы',
    result: 'Покупатель оставляет отзыв.',
    check: 'Оставить отзыв о булке.',
    step: 'submitted',
  },
];
