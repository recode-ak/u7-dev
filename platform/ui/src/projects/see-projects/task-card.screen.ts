import { ListPolisesUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetProjectUcDef,
  GetTaskUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import { TaskScreenDef } from 'open-polis/tasks-ui';
import * as v from 'valibot';
import { DeedAbove, DeedPath } from '../shared/deed-path';
import { GoalCardScreenDef } from '../shared/goal-card.screen';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectsView } from '../shared/projects-place';
import { CurrentDeedsScreenDef } from './current-deeds.screen';

const TaskId = F.uuid('задачи');

const Task = v.object({
  text: v.pipe(v.string(), v.description('Что сделать')),
  words: v.pipe(
    v.string(),
    v.description('Чей ход, а у закрытой — чем кончилась'),
  ),
  author: v.pipe(
    v.optional(v.string()),
    v.description(
      'Кто поставил; нет — поставил не человек или имени не прочитать',
    ),
  ),
  since: v.pipe(v.string(), v.description('Когда поставили, день словами')),
  due: v.pipe(
    v.optional(v.string()),
    v.description('Срок, день словами; нет — не называли'),
  ),
});

const ID = '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64';
const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const ORDER = '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10';
const CHECK = {
  text: 'Проверить заказ с телефона',
  words: 'никто не взял',
  author: 'Нурлан',
  since: '20 декабря',
} as const;
const PROJECT = { kind: 'project', name: 'Сайт пекарни' } as const;
const INSIDE = {
  actions: 'none',
  path: [PROJECT, { kind: 'goal', name: 'Форма заказа' }],
  above: { goalId: BAKERY, projectId: ORDER },
} as const;
const params = { taskId: ID };

/** Задача: где стоит, чей ход; делают с ней — на экране open-polis. */
export const TaskCardScreenDef = ScreenDef.define({
  name: 'taskCard',
  label: 'Задача',
  description: 'Где стоит задача, кто её делает, кто и когда поставил.',
  params: v.strictObject({ ...ProjectsView, taskId: TaskId }),
  reads: [GetTaskUcDef, GetProjectUcDef, ListPolisesUcDef],
  data: v.object({
    gone: v.pipe(
      v.optional(v.literal(true)),
      v.description('Задачи больше нет; нет — она есть или не прочиталась'),
    ),
    task: v.pipe(
      v.optional(Task),
      v.description('Задача; нет — показывать нечего'),
    ),
    path: v.pipe(
      v.optional(DeedPath),
      v.description('Где стоит; нет — вне целей или не прочитать'),
    ),
    pathUnread: v.pipe(
      v.optional(v.literal(true)),
      v.description('Стоит в цели, но какой она сейчас, не прочитать'),
    ),
    above: v.pipe(
      v.optional(DeedAbove),
      v.description(
        'Цель или проект выше; нет — задача вне целей или не прочитать',
      ),
    ),
    actions: v.pipe(
      v.picklist(['some', 'none', 'unread']),
      v.description(
        'Может ли человек что-то сделать с задачей здесь; unread — сейчас не узнать',
      ),
    ),
  }),
  actions: {
    act: {
      label: 'Действия',
      description: 'Взять, сделать, отказаться или отменить — что можно тебе.',
      to: (): readonly AnyScreenDef[] => [TaskScreenDef],
    },
    toGoal: {
      label: 'К цели',
      description: 'Карточка цели, в которой стоит задача.',
      to: (): readonly AnyScreenDef[] => [
        GoalCardScreenDef,
        ProjectCardScreenDef,
      ],
    },
    toProject: {
      label: 'К проекту',
      description: 'Карточка проекта, в котором стоит задача.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    current: {
      label: 'К «Текущим»',
      description: 'Дела вне проектов: эта задача среди них.',
      to: (): readonly AnyScreenDef[] => [CurrentDeedsScreenDef],
    },
    all: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
  },
  examples: {
    offered: {
      label: 'Предложена тебе',
      description: 'Можно взять или отказаться.',
      params,
      data: {
        ...INSIDE,
        actions: 'some',
        task: { ...CHECK, words: 'предложена тебе', due: '15 января' },
      },
    },
    mine: {
      label: 'Делаешь ты',
      description: 'Можно сдать или отказаться.',
      params,
      data: {
        ...INSIDE,
        actions: 'some',
        task: { ...CHECK, words: 'делаешь ты' },
      },
    },
    given: {
      label: 'Поставил ты, делает другой',
      description: 'Можно отменить.',
      params,
      data: {
        ...INSIDE,
        actions: 'some',
        task: { ...CHECK, words: 'делает Данияр' },
      },
    },
    seen: {
      label: 'Смотрит посторонний',
      description: 'Делать с ней нечего, а чей ход — видно.',
      params,
      data: { ...INSIDE, task: CHECK },
    },
    deep: {
      label: 'В цели внутри цели',
      description: 'Путь из трёх ступеней; ведёт агент.',
      params,
      data: {
        ...INSIDE,
        path: [...INSIDE.path, { kind: 'goal', name: 'Чек' }],
        task: { ...CHECK, words: 'ведёт агент' },
      },
    },
    inProject: {
      label: 'Прямо в проекте',
      description: 'Поставило приложение: кто поставил, не говорим.',
      params,
      data: {
        actions: 'none',
        path: [PROJECT],
        above: { projectId: BAKERY },
        task: {
          text: CHECK.text,
          words: 'ведёт приложение',
          since: CHECK.since,
        },
      },
    },
    inCurrent: {
      label: 'В цели из «Текущих»',
      description: 'Цель ни во что не вложена: открывает её карточка проекта.',
      params,
      data: {
        actions: 'none',
        path: [{ kind: 'goal', name: 'Навести порядок в витрине' }],
        above: { projectId: BAKERY },
        task: CHECK,
      },
    },
    deepInCurrent: {
      label: 'В цели внутри цели из «Текущих»',
      description: 'Верхняя ступень — цель, не проект.',
      params,
      data: {
        ...INSIDE,
        path: [
          { kind: 'goal', name: 'Навести порядок в витрине' },
          { kind: 'goal', name: 'Форма заказа' },
        ],
        task: CHECK,
      },
    },
    apart: {
      label: 'Вне целей',
      description: 'Вверх — к «Текущим».',
      params,
      data: { actions: 'none', task: CHECK },
    },
    closed: {
      label: 'Сделана',
      description: 'Открыли из старого сообщения.',
      params,
      data: { ...INSIDE, task: { ...CHECK, words: 'сделана' } },
    },
    unread: {
      label: 'Прочиталась только она',
      description: 'Где стоит и что с ней можно сделать, не узнать.',
      params,
      data: { actions: 'unread', pathUnread: true, task: CHECK },
    },
    gone: {
      label: 'Задачи больше нет',
      description: 'Её удалили, пока человек шёл.',
      params,
      data: { actions: 'none', gone: true },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params,
      data: { actions: 'none' },
    },
  },
});
