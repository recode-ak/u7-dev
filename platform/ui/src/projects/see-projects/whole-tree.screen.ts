import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { DeedId, DeedRow, DeedsUnread } from '../shared/deed-row';
import { GoalCardScreenDef } from '../shared/goal-card.screen';
import { pageNumber } from '../shared/goal-place';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectsPlace } from '../shared/projects-place';
import { TaskCardScreenDef } from './task-card.screen';

const TREE = (): readonly AnyScreenDef[] => [WholeTreeScreenDef];

const GoalNumber = v.pipe(
  v.string(),
  v.description(
    'Номер цели по плану на каждой ступени: 1, 1.1, 1.1.1; закрытые в счёт',
  ),
);

const Deed = v.object({
  id: DeedId,
  goalId: v.pipe(
    v.optional(F.uuid('проекта или цели')),
    v.description('Внутри чего стоит цель; нет — это задача'),
  ),
  depth: v.pipe(
    v.number(),
    v.description('На сколько ступеней ниже проекта; прямо в нём — 0'),
  ),
  number: v.pipe(v.optional(GoalNumber), v.description('Нет — это задача')),
  name: DeedRow.name,
  words: DeedRow.words,
  line: DeedRow.line,
});

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const DELIVERY = '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32';
const COURIERS = '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21';
const PHONE = {
  id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
  depth: 0,
  name: 'Проверить заказ с телефона',
  words: 'никто не взял',
  line: '– Проверить заказ с телефона — никто не взял',
} as const;
const GOALS = [
  {
    id: DELIVERY,
    goalId: ID,
    depth: 0,
    number: '3',
    name: 'Доставка',
    words: 'в работе',
    line: '3. 🎯 Доставка — в работе',
  },
  {
    id: COURIERS,
    goalId: DELIVERY,
    depth: 1,
    number: '3.1',
    name: 'Курьеры',
    words: 'принята',
    line: '3.1. 🎯 Курьеры — принята',
  },
  {
    id: '5c8d0e21-6f30-4b47-9e2c-0a1f4d7b8c32',
    goalId: COURIERS,
    depth: 2,
    number: '3.1.2',
    name: 'Адрес на карте',
    words: 'ждёт твоей приёмки',
    line: '3.1.2. 🎯 Адрес на карте — ждёт твоей приёмки',
  },
] as const;
const ADDRESS = {
  id: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
  depth: 3,
  name: 'Показать курьеру адрес',
  words: 'делает Данияр',
  line: '– Показать курьеру адрес — делает Данияр',
} as const;
const NAME = 'Сайт пекарни';

/** Проект целиком: на его карточке видна только первая ступень. */
export const WholeTreeScreenDef = ScreenDef.define({
  name: 'wholeTree',
  label: 'Всё дерево',
  description:
    'Открытые цели и задачи проекта на любой глубине, по плану и с номерами.',
  params: v.strictObject({
    ...ProjectsPlace,
    projectId: F.uuid('проекта'),
    page: pageNumber('«Всего дерева»'),
  }),
  reads: [GetProjectUcDef, ListNestedGoalsUcDef, ListTasksUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта; нет — проекта не прочитать'),
    ),
    current: v.pipe(
      v.optional(v.literal(true)),
      v.description('Это цель из «Текущих»; нет — проект'),
    ),
    closed: v.pipe(
      v.optional(v.picklist(['completed', 'stopped'])),
      v.description('Проект выполнен или остановлен; нет — идёт'),
    ),
    deeds: v.pipe(
      v.array(Deed),
      v.description(
        'Страница дел сверху вниз: задачи — перед целями той же ступени; закрытая цель — только когда внутри неё есть открытое',
      ),
    ),
    inside: v.pipe(
      v.optional(v.array(v.object({ number: GoalNumber, name: DeedRow.name }))),
      v.description(
        'Внутри каких целей стоит первое дело не первой страницы, сверху вниз; нет — прямо в проекте или страница первая',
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
    unread: DeedsUnread,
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
      description: 'Первая страница дерева.',
      to: TREE,
    },
    more: {
      label: 'Ещё дела',
      description: 'Следующая страница дерева.',
      to: TREE,
    },
    toGoal: {
      label: 'К цели',
      description:
        'Карточка этой же цели: у цели из «Текущих» она та же, что у проекта.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    toProject: {
      label: 'К проекту',
      description: 'Карточка этого же проекта.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    all: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
  },
  examples: {
    threeSteps: {
      label: 'Три ступени',
      description:
        'Задача прямо в проекте и цель в цели; средняя закрыта, но внутри неё есть открытое.',
      params: { projectId: ID },
      data: { name: NAME, deeds: [PHONE, ...GOALS, ADDRESS] },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description: 'Сказано, внутри чего первое дело.',
      params: { projectId: ID, page: 2 },
      data: {
        name: NAME,
        deeds: [ADDRESS],
        inside: GOALS.map(({ number, name }) => ({ number, name })),
        page: 2,
        more: true,
      },
    },
    outside: {
      label: 'Цель из «Текущих»',
      description: 'Ни во что не вложена: это цель, а не проект.',
      params: { projectId: ID },
      data: {
        name: 'Навести порядок в витрине',
        current: true,
        deeds: [PHONE],
      },
    },
    none: {
      label: 'Открытого нет',
      description: 'Открыли из старого сообщения: всё внутри закрыли.',
      params: { projectId: ID },
      data: { name: NAME, deeds: [] },
    },
    completed: {
      label: 'Проект выполнен',
      description: 'Открыли из старого сообщения.',
      params: { projectId: ID },
      data: { name: NAME, closed: 'completed', deeds: [] },
    },
    outsideStopped: {
      label: 'Цель из «Текущих» остановлена',
      description: 'Слова о цели, не о проекте.',
      params: { projectId: ID },
      data: {
        name: 'Навести порядок в витрине',
        current: true,
        closed: 'stopped',
        deeds: [],
      },
    },
    projectSilent: {
      label: 'Проект не прочитать',
      description: 'Дела на месте, имени нет.',
      params: { projectId: ID },
      data: { deeds: [PHONE] },
    },
    projectSilentEmpty: {
      label: 'Проект не прочитать, дел не видно',
      description: 'Открытого не нашли, но и проект не ответил.',
      params: { projectId: ID },
      data: { deeds: [] },
    },
    goalsSilent: {
      label: 'Цели не прочитать',
      description: 'Видны только задачи прямо в проекте.',
      params: { projectId: ID },
      data: { name: NAME, deeds: [PHONE], unread: ['goals'] },
    },
    tasksSilent: {
      label: 'Задачи не прочитать',
      description: 'Цели на месте.',
      params: { projectId: ID },
      data: { name: NAME, deeds: [GOALS[0]], unread: ['tasks'] },
    },
    silent: {
      label: 'Не прочитать ничего',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: { deeds: [], unread: ['goals', 'tasks'] },
    },
  },
});
