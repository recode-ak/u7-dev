import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { DeedAbove } from './deed-path';
import { GoalCardScreenDef } from './goal-card.screen';
import { GoalOptionsScreenDef } from './goal-options.screen';
import { GoalsPlace, pageNumber } from './goal-place';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectListScreenDef } from './project-list.screen';

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const PAYMENT = '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21';
const GoalId = F.uuid('цели');
const LIST = (): readonly AnyScreenDef[] => [GoalListScreenDef];

/** «Все цели»: и закрытые, пока их не скрыли; порядок выбирают в «Опциях». */
export const GoalListScreenDef = ScreenDef.define({
  name: 'goalList',
  label: 'Все цели',
  description: 'Цели прямо внутри проекта или цели и что с каждой.',
  params: v.strictObject({ ...GoalsPlace, page: pageNumber('целей') }),
  reads: [ListNestedGoalsUcDef, GetProjectUcDef],
  data: v.object({
    within: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта или цели, внутри которой они; нет — их нет'),
    ),
    above: v.pipe(
      v.optional(DeedAbove),
      v.description(
        'Сам проект или цель, внутри которой они; нет — их нет или не прочитать',
      ),
    ),
    goals: v.pipe(
      v.optional(
        v.array(
          v.object({
            projectId: GoalId,
            line: v.pipe(v.string(), v.description('Номер, имя и состояние')),
          }),
        ),
      ),
      v.description(
        'Страница целей по порядку; пусто — их не заводили или все скрыты; нет — сейчас не прочитать',
      ),
    ),
    hidden: v.pipe(
      v.optional(v.number()),
      v.description('Сколько закрытых целей скрыто; нет — ни одной'),
    ),
    page: v.pipe(
      v.optional(v.number()),
      v.description('Какая это страница, с единицы; нет — она одна'),
    ),
    more: v.pipe(
      v.optional(v.literal(true)),
      v.description('Есть и следующая страница'),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть цель',
      description: 'Карточка цели из строки списка.',
      input: v.object({ projectId: GoalId }),
      row: { list: 'goals', key: 'projectId', label: 'line' },
      to: (): readonly AnyScreenDef[] => [GoalCardScreenDef],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница целей.',
      to: LIST,
    },
    more: {
      label: 'Ещё целей',
      description: 'Следующая страница целей.',
      to: LIST,
    },
    options: {
      label: 'Опции',
      description: 'Порядок и показ закрытых.',
      to: (): readonly AnyScreenDef[] => [GoalOptionsScreenDef],
    },
    toGoal: {
      label: 'К цели',
      description:
        'Карточка цели, внутри которой эти цели; цель из «Текущих» открывает карточка проекта.',
      to: (): readonly AnyScreenDef[] => [
        GoalCardScreenDef,
        ProjectCardScreenDef,
      ],
    },
    toProject: {
      label: 'К проекту',
      description: 'Карточка проекта, внутри которого эти цели.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    all: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Цели есть',
      description: 'Сверху та, что ждёт приёмки.',
      params: { goalId: ID },
      data: {
        within: 'Сайт пекарни',
        above: { projectId: ID },
        goals: [
          {
            projectId: PAYMENT,
            line: '2. Оплата — ждёт приёмки',
          },
          {
            projectId: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
            line: '3. Доставка — впереди',
          },
          {
            projectId: '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10',
            line: '1. Форма заказа — принята',
          },
        ],
      },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description:
        'Можно дальше и к первой; для краткости в примере одна строка.',
      params: { goalId: ID, page: 2 },
      data: {
        within: 'Сайт пекарни',
        above: { projectId: ID },
        goals: [
          {
            projectId: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
            line: '9. Доставка — впереди',
          },
        ],
        page: 2,
        more: true,
      },
    },
    inGoal: {
      label: 'Цели внутри цели',
      description: 'Вверх — к ней, а не к проекту.',
      params: { goalId: PAYMENT },
      data: {
        within: 'Оплата',
        above: { goalId: ID, projectId: PAYMENT },
        goals: [
          {
            projectId: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
            line: '1. Договор с банком — в работе',
          },
        ],
      },
    },
    inCurrent: {
      label: 'Цели внутри цели из «Текущих»',
      description: 'Проекта выше нет: вверх — к ней.',
      params: { goalId: ID },
      data: {
        within: 'Навести порядок в витрине',
        above: { projectId: ID, current: true },
        goals: [{ projectId: PAYMENT, line: '1. Разобрать полки — в работе' }],
      },
    },
    hidden: {
      label: 'Открытых нет, закрытые скрыты',
      description: 'Показать их можно в «Опциях».',
      params: { goalId: ID, closed: false },
      data: {
        within: 'Сайт пекарни',
        above: { projectId: ID },
        goals: [],
        hidden: 2,
      },
    },
    none: {
      label: 'Целей нет',
      description: 'Внутри ничего не заводили.',
      params: { goalId: ID },
      data: { goals: [] },
    },
    silent: {
      label: 'Цели не прочитать',
      description: 'open-polis молчит.',
      params: { goalId: ID },
      data: {},
    },
  },
});
