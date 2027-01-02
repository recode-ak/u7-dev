import {
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { DeedId, DeedRow, DeedsPage, DeedsUnread } from '../shared/deed-row';
import { deedExample } from '../shared/deed-row.example';
import { GoalCardScreenDef } from '../shared/goal-card.screen';
import { pageNumber } from '../shared/goal-place';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectsView } from '../shared/projects-place';
import { TaskCardScreenDef } from './task-card.screen';

const LIST = (): readonly AnyScreenDef[] => [ClosedDeedsScreenDef];

const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const ORDER = '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10';
const PROJECT = { kind: 'project', name: 'Сайт пекарни' } as const;
const PHOTOS = {
  kind: 'goal',
  id: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
  goalId: BAKERY,
  name: 'Фотографии хлеба',
  words: 'принята 20 декабря',
} as const;
const MASK = {
  kind: 'task',
  id: '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64',
  name: 'Маска номера',
  words: 'сделана 22 декабря',
} as const;

/** «Закрытые»: чем кончилось всё, что уже не в дереве. */
export const ClosedDeedsScreenDef = ScreenDef.define({
  name: 'closedDeeds',
  label: 'Закрытые',
  description:
    'Закрытые цели и задачи внутри проекта или цели на любой глубине, последние — первыми.',
  params: v.strictObject({
    ...ProjectsView,
    goalId: v.pipe(
      v.optional(F.uuid('проекта или цели')),
      v.description(
        'Внутри чего стоит цель; нет — смотрят проект или цель из «Текущих»',
      ),
    ),
    projectId: F.uuid('проекта или цели, внутри которой смотрят'),
    current: v.pipe(
      v.optional(v.literal(true)),
      v.description('Это цель из «Текущих»; нет — не она'),
    ),
    page: pageNumber('закрытых'),
  }),
  reads: [ListNestedGoalsUcDef, ListTasksUcDef],
  data: v.object({
    place: v.pipe(
      v.object({
        kind: v.pipe(
          v.picklist(['project', 'goal']),
          v.description('Проект или цель'),
        ),
        name: v.pipe(
          v.optional(v.string()),
          v.description('Имя; нет — из прочитанного его не узнать'),
        ),
      }),
      v.description('Внутри чего смотрят'),
    ),
    ...DeedsPage,
    deeds: v.pipe(
      v.array(DeedRow),
      v.description('Закрытое, последнее первым; ступень у всех одна'),
    ),
    unread: DeedsUnread,
  }),
  actions: {
    open: {
      label: 'Открыть дело',
      description: 'Карточка закрытой цели или задачи из строки списка.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [GoalCardScreenDef, TaskCardScreenDef],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница закрытых.',
      to: LIST,
    },
    more: {
      label: 'Ещё дела',
      description: 'Следующая страница закрытых.',
      to: LIST,
    },
    toGoal: {
      label: 'К цели',
      description:
        'Карточка цели, внутри которой смотрят; цель из «Текущих» открывает карточка проекта.',
      to: (): readonly AnyScreenDef[] => [
        GoalCardScreenDef,
        ProjectCardScreenDef,
      ],
    },
    toProject: {
      label: 'К проекту',
      description: 'Карточка проекта, внутри которого смотрят.',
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
      label: 'В проекте',
      description: 'Под тем, что лежит глубже, — в какой оно цели.',
      params: { projectId: BAKERY },
      data: {
        place: PROJECT,
        deeds: [
          deedExample({ ...MASK, number: '1', place: 'Поля формы' }),
          deedExample({ ...PHOTOS, number: '2' }),
          deedExample({
            kind: 'task',
            id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
            number: '3',
            name: 'Печатать визитки',
            words: 'отменена 12 декабря',
          }),
        ],
      },
    },
    inGoal: {
      label: 'В цели',
      description: 'Вверх — к ней же.',
      params: { goalId: BAKERY, projectId: ORDER },
      data: {
        place: { kind: 'goal', name: 'Форма заказа' },
        deeds: [deedExample({ ...MASK, number: '1' })],
      },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description:
        'Можно дальше и к первой; для краткости в примере одна строка.',
      params: { projectId: BAKERY, page: 2 },
      data: {
        place: PROJECT,
        deeds: [deedExample({ ...PHOTOS, number: '16' })],
        page: 2,
        more: true,
      },
    },
    none: {
      label: 'Пусто',
      description: 'Открыли из старого сообщения: закрытого здесь больше нет.',
      params: { projectId: BAKERY },
      data: { place: { kind: 'project' }, deeds: [] },
    },
    tasksSilent: {
      label: 'Задачи не прочитать',
      description: 'Закрытые цели на месте.',
      params: { projectId: BAKERY },
      data: {
        place: PROJECT,
        deeds: [deedExample({ ...PHOTOS, number: '1' })],
        unread: ['tasks'],
      },
    },
    restSilent: {
      label: 'Виденное пусто, задачи не прочитать',
      description: 'Что закрытого нет, сказать нельзя: прочитано не всё.',
      params: { projectId: BAKERY },
      data: { place: PROJECT, deeds: [], unread: ['tasks'] },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: BAKERY },
      data: {
        place: { kind: 'project' },
        deeds: [],
        unread: ['goals', 'tasks'],
      },
    },
  },
});
