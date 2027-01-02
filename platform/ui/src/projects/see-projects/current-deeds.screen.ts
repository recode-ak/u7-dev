import {
  GetCurrentUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { DeedId, DeedsPage, DeedsUnread } from '../shared/deed-row';
import { deedExample } from '../shared/deed-row.example';
import { GoalCardScreenDef } from '../shared/goal-card.screen';
import { pageNumber } from '../shared/goal-place';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectsPlace } from '../shared/projects-place';
import { TaskCardScreenDef } from './task-card.screen';

const LIST = (): readonly AnyScreenDef[] => [CurrentDeedsScreenDef];

const WINDOW = '5c8d0e21-6f30-4b47-9e2c-0a1f4d7b8c32';
const CHAIRS = {
  kind: 'task',
  id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
  name: 'Заказать стулья в переговорную',
  words: 'никто не взял',
} as const;

/** «Текущие»: открытое вне проектов — мелкое, что заводят без большой цели. */
export const CurrentDeedsScreenDef = ScreenDef.define({
  name: 'currentDeeds',
  label: 'Текущие',
  description:
    'Открытые цели и задачи компании вне проектов и то, что внутри этих целей.',
  params: v.strictObject({ ...ProjectsPlace, page: pageNumber('«Текущих»') }),
  reads: [GetCurrentUcDef, ListNestedGoalsUcDef, ListTasksUcDef],
  data: v.object({ ...DeedsPage, unread: DeedsUnread }),
  actions: {
    open: {
      label: 'Открыть дело',
      description: 'Карточка цели или задачи из строки списка.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [
        ProjectCardScreenDef,
        GoalCardScreenDef,
        TaskCardScreenDef,
      ],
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
      label: 'Цель с вложенным и задача',
      description: 'Что с целью вне проектов, open-polis не говорит.',
      params: {},
      data: {
        deeds: [
          deedExample({
            kind: 'goal',
            id: WINDOW,
            number: '1',
            name: 'Навести порядок в витрине',
          }),
          deedExample({
            kind: 'goal',
            id: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
            goalId: WINDOW,
            number: '1.1',
            name: 'Новые ценники',
            words: 'в работе',
          }),
          deedExample({ ...CHAIRS, number: '2' }),
        ],
      },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description: 'Сверху — к началу списка.',
      params: { page: 2 },
      data: {
        deeds: [deedExample({ ...CHAIRS, number: '16' })],
        page: 2,
        more: true,
      },
    },
    none: {
      label: 'Пусто',
      description: 'Открыли из старого сообщения: всё закрыли.',
      params: {},
      data: { deeds: [] },
    },
    insideSilent: {
      label: 'Внутрь целей не заглянуть',
      description: 'Сами «Текущие» на месте.',
      params: {},
      data: {
        deeds: [deedExample({ ...CHAIRS, number: '1' })],
        unread: ['goals', 'tasks'],
      },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params: {},
      data: {},
    },
  },
});
