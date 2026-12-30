import { GetHistoryUcDef } from '@u7-dev/domain/history/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';

const Change = v.object({
  field: v.pipe(
    v.picklist([
      'name',
      'result',
      'customer',
      'due',
      'polis',
      'manager',
      'acceptor',
      'check',
      'reason',
      'ready',
      'where',
      'words',
      'outcome',
      'remark',
    ]),
    v.description('Что изменилось; с reason — исправленные слова записи'),
  ),
  now: v.pipe(
    v.optional(v.string()),
    v.description('Как стало; нет — сняли или имени не прочитать'),
  ),
  was: v.pipe(
    v.optional(v.string()),
    v.description('Как было; нет — не называли или имени не прочитать'),
  ),
});

const Said = v.object({
  as: v.pipe(
    v.picklist([
      'reason',
      'ready',
      'where',
      'words',
      'outcome',
      'remark',
      'customer',
    ]),
    v.description(
      'Причина, что готово, где посмотреть, слова приёмки, чем кончилось без приёмки, что доделать, с чьих слов приняли',
    ),
  ),
  text: v.pipe(v.string(), v.description('Сами слова')),
});

const Entry = v.object({
  kind: v.pipe(
    v.picklist([
      'created',
      'changed',
      'managerAssigned',
      'acceptorAssigned',
      'ownPolisGiven',
      'stageAdded',
      'stageChanged',
      'stageDueMoved',
      'stageSplit',
      'stageRemoved',
      'stageStarted',
      'stageSubmitted',
      'stageAccepted',
      'stageReturned',
      'goalAdded',
      'goalStarted',
      'goalSubmitted',
      'goalReturned',
      'goalAccepted',
      'goalDone',
      'goalStopped',
      'completed',
      'stopped',
      'wordsCorrected',
    ]),
    v.description(
      'Что случилось: вид записи open-polis; о цели внутри проекта завести, закрыть и остановить — свои',
    ),
  ),
  day: v.pipe(v.string(), v.description('Когда, день словами')),
  who: v.pipe(
    v.optional(v.string()),
    v.description(
      'Кто записал: человек или приложение; нет — имени не прочитать',
    ),
  ),
  agent: v.pipe(
    v.optional(v.literal(true)),
    v.description(
      'Записал агент по поручению того, кто в who; нет — человек сам или приложение',
    ),
  ),
  part: v.pipe(
    v.optional(v.string()),
    v.description(
      'О какой стадии прежнего плана запись; имя — каким было в тот день',
    ),
  ),
  corrected: v.pipe(
    v.optional(v.string()),
    v.description('За какой день запись, чьи слова исправили'),
  ),
  changes: v.pipe(
    v.array(Change),
    v.description('Что стало и что было; пусто — ничего не меняли'),
  ),
  said: v.pipe(v.array(Said), v.description('Слова автора; пусто — без слов')),
});

const Page = v.pipe(v.number(), v.integer(), v.minValue(1));

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** «История» проекта или цели: что меняли и почему, от новых записей к старым. */
export const ProjectHistoryScreenDef = ScreenDef.define({
  name: 'projectHistory',
  label: 'История изменений',
  description: 'Записи проекта или цели: день, кто, что изменилось и почему.',
  params: v.strictObject({
    projectId: F.uuid('проекта или цели'),
    page: v.pipe(
      v.optional(Page),
      v.description('Какая страница; нет — первая, самая новая'),
    ),
  }),
  reads: [GetProjectUcDef, GetHistoryUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта или цели; нет — не прочитать'),
    ),
    page: v.pipe(Page, v.description('Какая страница открыта')),
    more: v.pipe(v.boolean(), v.description('Есть ли записи старше')),
    entries: v.pipe(
      v.optional(v.array(Entry)),
      v.description('Записи от новых к старым; нет — не прочитать'),
    ),
  }),
  actions: {
    newer: {
      label: '« Пред.',
      description: 'Записи новее этих.',
      to: (): readonly AnyScreenDef[] => [ProjectHistoryScreenDef],
    },
    older: {
      label: 'След. »',
      description: 'Записи старше этих.',
      to: (): readonly AnyScreenDef[] => [ProjectHistoryScreenDef],
    },
  },
  examples: {
    agreement: {
      label: 'Меняли договорённость',
      description:
        'Проекту дали свой полис, назвали принимающего, проект передали, срок перенесли, заказчика сняли, проект завели.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        page: 1,
        more: false,
        entries: [
          {
            kind: 'ownPolisGiven',
            day: '28 марта',
            who: 'Нурболат',
            changes: [
              { field: 'manager', now: 'Сауле', was: 'Нурлан' },
              { field: 'acceptor', was: 'Айгуль' },
            ],
            said: [{ as: 'reason', text: 'Команда ведёт дело сама.' }],
          },
          {
            kind: 'acceptorAssigned',
            day: '27 марта',
            who: 'Нурболат',
            changes: [{ field: 'acceptor', now: 'Айгуль' }],
            said: [{ as: 'reason', text: 'Проверяет заказчик.' }],
          },
          {
            kind: 'changed',
            day: '25 марта',
            who: 'Нурболат',
            changes: [{ field: 'polis', now: 'gis-expert', was: 'u7-dev' }],
            said: [{ as: 'reason', text: 'Теперь это их дело.' }],
          },
          {
            kind: 'changed',
            day: '20 марта',
            who: 'Нурболат',
            changes: [{ field: 'due', now: '1 июня', was: '1 мая' }],
            said: [{ as: 'reason', text: 'Ждём камеру.' }],
          },
          {
            kind: 'changed',
            day: '12 марта',
            changes: [
              { field: 'name', now: 'Сайт пекарни', was: 'Сайт' },
              { field: 'customer', was: 'Кофейня' },
              { field: 'due', now: '1 мая' },
            ],
            said: [],
          },
          {
            kind: 'managerAssigned',
            day: '11 марта',
            who: 'Нурболат',
            changes: [{ field: 'manager', now: 'Нурлан', was: 'Нурболат' }],
            said: [{ as: 'reason', text: 'Так ближе к заказчику.' }],
          },
          {
            kind: 'created',
            day: '10 марта',
            who: 'Нурболат',
            changes: [],
            said: [],
          },
        ],
      },
    },
    goal: {
      label: 'Цель внутри проекта',
      description: 'Приняли, вернули, сдали, начали, завели.',
      params: { projectId: ID },
      data: {
        name: 'Оплата',
        page: 1,
        more: false,
        entries: [
          {
            kind: 'goalAccepted',
            day: '7 апреля',
            who: 'Нурболат',
            changes: [],
            said: [
              { as: 'words', text: 'Оплатили булку картой.' },
              { as: 'customer', text: 'Пекарня' },
            ],
          },
          {
            kind: 'goalReturned',
            day: '6 апреля',
            who: 'Нурболат',
            changes: [],
            said: [{ as: 'remark', text: 'Чек не приходит.' }],
          },
          {
            kind: 'goalSubmitted',
            day: '5 апреля',
            who: 'Нурлан',
            changes: [],
            said: [
              { as: 'ready', text: 'Платят картой.' },
              { as: 'where', text: 'На сайте, в корзине.' },
            ],
          },
          {
            kind: 'goalStarted',
            day: '4 апреля',
            who: 'Нурлан',
            changes: [],
            said: [],
          },
          {
            kind: 'goalAdded',
            day: '2 апреля',
            who: 'Нурлан',
            changes: [],
            said: [],
          },
        ],
      },
    },
    byAgent: {
      label: 'Цель ведёт агент',
      description:
        'Агент завёл, начал и сдал, вернул человек; у одной записи имени не прочитать.',
      params: { projectId: ID },
      data: {
        name: 'Оплата',
        page: 1,
        more: false,
        entries: [
          {
            kind: 'goalReturned',
            day: '6 апреля',
            who: 'Нурболат',
            changes: [],
            said: [{ as: 'remark', text: 'Чек не приходит.' }],
          },
          {
            kind: 'goalSubmitted',
            day: '5 апреля',
            who: 'Нурлан',
            agent: true,
            changes: [],
            said: [
              { as: 'ready', text: 'Платят картой.' },
              { as: 'where', text: 'На сайте, в корзине.' },
            ],
          },
          {
            kind: 'goalStarted',
            day: '4 апреля',
            who: 'Нурлан',
            agent: true,
            changes: [],
            said: [],
          },
          {
            kind: 'goalAdded',
            day: '2 апреля',
            agent: true,
            changes: [],
            said: [],
          },
        ],
      },
    },
    goalClosed: {
      label: 'Цель закрыли без приёмки',
      description: 'Одну закрыло приложение, другую остановили.',
      params: { projectId: ID },
      data: {
        name: 'Доставка',
        page: 1,
        more: false,
        entries: [
          {
            kind: 'wordsCorrected',
            day: '10 апреля',
            who: 'u7-dev',
            corrected: '9 апреля',
            changes: [{ field: 'outcome', now: 'Влили.', was: 'Влли.' }],
            said: [],
          },
          {
            kind: 'goalDone',
            day: '9 апреля',
            who: 'u7-dev',
            changes: [],
            said: [{ as: 'outcome', text: 'Влили.' }],
          },
          {
            kind: 'goalStopped',
            day: '9 апреля',
            who: 'Нурболат',
            changes: [],
            said: [{ as: 'reason', text: 'Не просили.' }],
          },
        ],
      },
    },
    parts: {
      label: 'Стадии прежнего плана',
      description: 'Все записи о стадиях; есть и новее, и старше.',
      params: { projectId: ID, page: 2 },
      data: {
        name: 'Сайт пекарни',
        page: 2,
        more: true,
        entries: [
          {
            kind: 'stopped',
            day: '9 апреля',
            who: 'Нурболат',
            changes: [],
            said: [{ as: 'reason', text: 'Пекарня закрылась.' }],
          },
          {
            kind: 'completed',
            day: '9 апреля',
            who: 'Нурболат',
            changes: [],
            said: [],
          },
          {
            kind: 'wordsCorrected',
            day: '8 апреля',
            who: 'Нурлан',
            part: 'Оплата',
            corrected: '7 апреля',
            changes: [{ field: 'words', now: 'Заказ доходит.', was: 'Готово' }],
            said: [],
          },
          {
            kind: 'stageAccepted',
            day: '7 апреля',
            who: 'Нурболат',
            part: 'Оплата',
            changes: [],
            said: [
              { as: 'words', text: 'Оплатили булку картой.' },
              { as: 'customer', text: 'Пекарня' },
            ],
          },
          {
            kind: 'stageReturned',
            day: '6 апреля',
            who: 'Нурболат',
            part: 'Оплата',
            changes: [],
            said: [{ as: 'remark', text: 'Чек не приходит.' }],
          },
          {
            kind: 'stageSubmitted',
            day: '5 апреля',
            who: 'Нурлан',
            part: 'Оплата',
            changes: [],
            said: [
              { as: 'ready', text: 'Платят картой.' },
              { as: 'where', text: 'На сайте, в корзине.' },
            ],
          },
          {
            kind: 'stageStarted',
            day: '4 апреля',
            who: 'Нурлан',
            part: 'Оплата',
            changes: [],
            said: [],
          },
          {
            kind: 'stageDueMoved',
            day: '3 апреля',
            who: 'Нурлан',
            part: 'Оплата',
            changes: [{ field: 'due', now: '7 апреля' }],
            said: [{ as: 'reason', text: 'Обещали заказчику.' }],
          },
          {
            kind: 'stageChanged',
            day: '3 апреля',
            who: 'Нурлан',
            part: 'Оплата',
            changes: [
              { field: 'check', now: 'Оплатить картой.', was: 'Оплатить.' },
            ],
            said: [{ as: 'reason', text: 'Наличные и так берут.' }],
          },
          {
            kind: 'stageAdded',
            day: '2 апреля',
            who: 'Нурлан',
            part: 'Оплата',
            changes: [],
            said: [],
          },
          {
            kind: 'stageSplit',
            day: '2 апреля',
            who: 'Нурлан',
            part: 'Магазин',
            changes: [],
            said: [{ as: 'reason', text: 'Слишком велика.' }],
          },
          {
            kind: 'stageRemoved',
            day: '1 апреля',
            who: 'Нурлан',
            part: 'Скидки',
            changes: [],
            said: [{ as: 'reason', text: 'Не просили.' }],
          },
        ],
      },
    },
    wordy: {
      label: 'Много слов',
      description: 'Причина длиннее, чем показывают целиком.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        page: 1,
        more: false,
        entries: [
          {
            kind: 'stopped',
            day: '9 апреля',
            changes: [],
            said: [{ as: 'reason', text: 'Долго ждали ответа. '.repeat(15) }],
          },
        ],
      },
    },
    silent: {
      label: 'Историю не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: { page: 1, more: false },
    },
  },
});
