import {
  ListAwaitingGoalsUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { DeedId } from '../shared/deed-row';
import { GoalCardScreenDef } from '../shared/goal-card.screen';
import { pageNumber } from '../shared/goal-place';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectsPlace } from '../shared/projects-place';
import { TaskCardScreenDef } from './task-card.screen';

const LIST = (): readonly AnyScreenDef[] => [WaitingDeedsScreenDef];

const Deed = v.object({
  kind: v.pipe(
    v.picklist(['goal', 'task']),
    v.description('Сданная цель или задача без исполнителя'),
  ),
  name: v.pipe(v.string(), v.description('Имя цели или что сделать')),
  place: v.pipe(
    v.optional(v.array(v.string())),
    v.description(
      'Имена ступеней над делом сверху вниз; вне проектов — «Текущие»; нет — не прочитать',
    ),
  ),
  id: DeedId,
  words: v.pipe(
    v.optional(v.string()),
    v.description(
      'Приёмка или задача у читателя, кто примет у других; нет — всё сказал заголовок группы',
    ),
  ),
  line: v.pipe(v.string(), v.description('Имя для кнопки')),
  group: v.pipe(
    v.picklist(['yours', 'nobody', 'acceptance']),
    v.description('Ждёт читателя, никто не взял или примет другой'),
  ),
  goalId: v.pipe(
    v.optional(F.uuid('проекта или цели')),
    v.description('Внутри чего стоит цель; нет — это задача'),
  ),
});

const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const PAYMENT = {
  id: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
  goalId: BAKERY,
  kind: 'goal',
  name: 'Оплата',
  line: '🎯 Оплата',
  group: 'yours',
  words: 'ждёт твоей приёмки',
  place: ['Сайт пекарни'],
} as const;
const CHECK = {
  id: '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64',
  kind: 'task',
  name: 'Проверить заказ с телефона на настоящих iPhone и Android',
  line: '📌 Проверить заказ с телефона на настоящих iPhone и Android',
  group: 'yours',
  words: 'предложена тебе',
  place: ['Сайт пекарни', 'Форма заказа'],
} as const;
const CHAIRS = {
  id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
  kind: 'task',
  name: 'Заказать стулья в переговорную',
  line: '📌 Заказать стулья в переговорную',
  group: 'nobody',
  place: ['Текущие'],
} as const;
const QUEUE = {
  id: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
  goalId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03',
  kind: 'goal',
  name: 'Запись к врачу',
  line: '🎯 Запись к врачу',
  group: 'acceptance',
  words: 'примет Марат',
  place: ['Очередь в поликлинику'],
} as const;

/** «Кого ждут дела»: сданное без приёмки и задачи, которые никто не взял. */
export const WaitingDeedsScreenDef = ScreenDef.define({
  name: 'waitingDeeds',
  label: 'Кого ждут дела',
  description:
    'Сданные цели и ничьи задачи всей компании: что ждёт читателя, что никто не взял, что примут другие.',
  params: v.strictObject({ ...ProjectsPlace, page: pageNumber('ждущих дел') }),
  reads: [ListAwaitingGoalsUcDef, ListTasksUcDef, ListNestedGoalsUcDef],
  data: v.object({
    deeds: v.pipe(
      v.array(Deed),
      v.description(
        'Страница дел: сперва группы по порядку, внутри — кто ждёт дольше',
      ),
    ),
    page: v.pipe(
      v.optional(v.number()),
      v.description('Какая это страница, с единицы; нет — она одна'),
    ),
    more: v.pipe(
      v.optional(v.literal(true)),
      v.description('Есть и следующая страница'),
    ),
    unread: v.pipe(
      v.optional(v.array(v.picklist(['goals', 'tasks', 'places']))),
      v.description(
        'Чего сейчас не прочитать: сданных целей, задач, мест; нет — прочитано всё',
      ),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть дело',
      description: 'Карточка цели или задачи из строки списка.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [GoalCardScreenDef, TaskCardScreenDef],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница дел.',
      to: LIST,
    },
    more: {
      label: 'Ещё дела',
      description: 'Следующая страница дел.',
      to: LIST,
    },
    all: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Ждут все трое',
      description: 'Своё, ничьё и то, что примет другой.',
      params: {},
      data: { deeds: [PAYMENT, CHECK, CHAIRS, QUEUE] },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description: 'Своего на ней нет.',
      params: { page: 2 },
      data: {
        deeds: [CHAIRS],
        page: 2,
        more: true,
      },
    },
    none: {
      label: 'Ничего не ждёт',
      description: 'Открыли из старого сообщения: всё приняли и разобрали.',
      params: {},
      data: { deeds: [] },
    },
    goalsSilent: {
      label: 'Сданные цели не прочитать',
      description: 'Задачи на месте.',
      params: {},
      data: {
        deeds: [CHAIRS],
        unread: ['goals'],
      },
    },
    tasksSilent: {
      label: 'Задачи не прочитать',
      description: 'Сданные цели на месте.',
      params: {},
      data: { deeds: [PAYMENT], unread: ['tasks'] },
    },
    placesSilent: {
      label: 'Где стоят задачи, не прочитать',
      description: 'Сами дела видны.',
      params: {},
      data: {
        deeds: [PAYMENT, { ...CHECK, place: undefined }],
        unread: ['places'],
      },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params: {},
      data: { deeds: [], unread: ['goals', 'tasks'] },
    },
  },
});
