import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HaveTaskScreenDef } from '../../reception/shared/have-task.screen';
import { NewProjectScreenDef } from '../run-projects/new-project.screen';
import { ClosedDeedsScreenDef } from '../see-projects/closed-deeds.screen';
import { CurrentDeedsScreenDef } from '../see-projects/current-deeds.screen';
import { TaskCardScreenDef } from '../see-projects/task-card.screen';
import { CanStart } from './can-start';
import { ClosedInside, DeedId, DeedsPage, DeedsUnread } from './deed-row';
import { deedExample } from './deed-row.example';
import { GoalCardScreenDef } from './goal-card.screen';
import { pageNumber } from './goal-place';
import { IsMember } from './is-member';
import { ProjectListScreenDef } from './project-list.screen';
import { ProjectMoreScreenDef } from './project-more.screen';
import { ProjectsPlace } from './projects-place';

const CARD = (): readonly AnyScreenDef[] => [ProjectCardScreenDef];

const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const BOT = '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02';
const STOPPED = '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03';
const DELIVERY = '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32';
const PROJECT = {
  name: 'Сайт пекарни',
  manager: 'Нурлан',
  managerLeft: false,
  state: 'open',
  due: '1 июня',
  company: 'Мастерская',
} as const;
const OWN = {
  name: 'Бот компании',
  managerLeft: false,
  state: 'open',
  company: 'Мастерская',
} as const;
const SEEN = { empty: false, canStart: false, isMember: false } as const;
const CHECK = {
  kind: 'task',
  id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
  name: 'Проверить заказ с телефона на настоящих iPhone и Android',
  words: 'никто не взял',
} as const;
const PAYMENT = {
  kind: 'goal',
  id: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
  goalId: BAKERY,
  name: 'Оплата',
  words: 'ждёт твоей приёмки',
} as const;
const COURIER = {
  kind: 'goal',
  id: DELIVERY,
  goalId: BAKERY,
  name: 'Доставка',
  words: 'в работе',
} as const;
const ADDRESS = {
  kind: 'goal',
  id: 'c7a5d203-4e9b-4f18-a246-8b1d3e6f9c43',
  goalId: DELIVERY,
  name: 'Курьер видит адрес',
  words: 'в работе',
} as const;
const DEEDS = [
  deedExample({ ...PAYMENT, number: '1' }),
  deedExample({ ...COURIER, number: '2' }),
  deedExample({ ...ADDRESS, number: '2.1' }),
  deedExample({
    kind: 'task',
    id: '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64',
    number: '2.1.1',
    name: 'Показать адрес на карте',
    words: 'ведёт агент',
  }),
  deedExample({ ...CHECK, number: '3' }),
];

/**
 * Проект: кто ведёт, срок и открытое внутри одним деревом. Без `projectId` — первый: так открывают и раздел, и прежние сообщения.
 */
export const ProjectCardScreenDef = ScreenDef.define({
  name: 'projectCard',
  label: 'Проект',
  description:
    'Кто ведёт, срок и дерево открытых целей и задач со словом, чей ход.',
  params: v.strictObject({
    ...ProjectsPlace,
    projectId: v.optional(F.uuid('проекта')),
    page: pageNumber('дел проекта'),
  }),
  reads: [
    GetProjectUcDef,
    ListProjectsUcDef,
    ListNestedGoalsUcDef,
    ListTasksUcDef,
    GetProjectRightsUcDef,
  ],
  data: v.object({
    canStart: CanStart,
    isMember: IsMember,
    empty: v.pipe(v.boolean(), v.description('Проектов ещё не заводили')),
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Какой проект открыт; нет — никакой'),
    ),
    project: v.pipe(
      v.optional(
        v.object({
          name: v.pipe(v.string(), v.description('Имя проекта')),
          company: v.pipe(v.string(), v.description('Чей проект')),
          state: v.pipe(
            v.picklist(['open', 'completed', 'stopped']),
            v.description('Идёт, выполнен или остановлен'),
          ),
          due: v.pipe(
            v.optional(v.string()),
            v.description('Срок, день словами; нет — его нет'),
          ),
          manager: v.pipe(
            v.optional(v.string()),
            v.description('Кто ведёт; нет — имени не прочитать'),
          ),
          managerLeft: v.pipe(
            v.boolean(),
            v.description('Ведущий вышел из компании'),
          ),
          closed: v.pipe(
            v.optional(v.string()),
            v.description('Когда закрыли, день словами; нет — открыт'),
          ),
          reason: v.pipe(
            v.optional(v.string()),
            v.description('Почему остановили; нет — не останавливали'),
          ),
        }),
      ),
      v.description('Проект; нет — сейчас не прочитать'),
    ),
    current: v.pipe(
      v.optional(v.literal(true)),
      v.description('Это цель из «Текущих»; нет — проект'),
    ),
    ...DeedsPage,
    unread: DeedsUnread,
    ...ClosedInside,
  }),
  actions: {
    open: {
      label: 'Открыть дело',
      description: 'Карточка цели или задачи из строки дерева.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [TaskCardScreenDef, GoalCardScreenDef],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница дел.',
      to: CARD,
    },
    more: {
      label: 'Ещё дела',
      description: 'Следующая страница дел.',
      to: CARD,
    },
    closed: {
      label: 'Закрытые',
      description: 'Закрытые цели и задачи внутри, на любой глубине.',
      to: (): readonly AnyScreenDef[] => [ClosedDeedsScreenDef],
    },
    about: {
      label: 'Ещё о проекте',
      description:
        'Заказчик, результат, итоги дней, работы, история, все цели и правка.',
      to: (): readonly AnyScreenDef[] => [ProjectMoreScreenDef],
    },
    current: {
      label: 'К «Текущим»',
      description: 'Дела вне проектов: эта цель среди них.',
      to: (): readonly AnyScreenDef[] => [CurrentDeedsScreenDef],
    },
    list: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания; там же заводят новый.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
    start: {
      label: 'Завести проект',
      description: 'Первый проект компании; кнопку видит координатор.',
      to: (): readonly AnyScreenDef[] => [NewProjectScreenDef],
    },
    wantOrder: {
      label: 'Хочу заказать',
      description:
        'С чем приходят и с кем говорить; сотрудник кнопку не видит; только пока проекта на странице нет.',
      to: (): readonly AnyScreenDef[] => [HaveTaskScreenDef],
    },
  },
  examples: {
    going: {
      label: 'Проект идёт',
      description: 'Три ступени: цели, цель внутри цели и задачи.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: DEEDS,
        hasClosed: true,
        closedCount: 19,
      },
    },
    folded: {
      label: 'Дел много',
      description: 'Одна ступень: сколько внутри и сколько ждёт читателя.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: { ...PROJECT, managerLeft: true },
        deeds: [
          deedExample({ ...PAYMENT, number: '1', inside: 'внутри 1' }),
          deedExample({
            ...COURIER,
            number: '2',
            inside: 'внутри 14, ждут тебя 2',
          }),
          deedExample({ ...CHECK, number: '3' }),
        ],
      },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description:
        'Можно дальше и к первой; для краткости в примере одна строка.',
      params: { projectId: BAKERY, page: 2 },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: [deedExample({ ...CHECK, number: '16' })],
        page: 2,
        more: true,
      },
    },
    outside: {
      label: 'Цель из «Текущих»',
      description: 'Ни во что не вложена: вверх — к «Текущим».',
      params: { projectId: BOT },
      data: {
        ...SEEN,
        projectId: BOT,
        project: { ...OWN, name: 'Навести порядок в витрине' },
        current: true,
        deeds: [deedExample({ ...CHECK, number: '1' })],
      },
    },
    outsideDone: {
      label: 'Цель из «Текущих» выполнена',
      description: 'Слова о цели, не о проекте.',
      params: { projectId: BOT },
      data: {
        ...SEEN,
        projectId: BOT,
        project: {
          ...OWN,
          name: 'Навести порядок в витрине',
          state: 'completed',
          closed: '20 мая',
        },
        current: true,
        deeds: [],
      },
    },
    nothingOpen: {
      label: 'Открытых дел нет',
      description: 'Проект ещё идёт; ни срока, ни имени ведущего.',
      params: { projectId: BOT },
      data: { ...SEEN, projectId: BOT, project: OWN, deeds: [] },
    },
    completed: {
      label: 'Проект выполнен',
      description: 'Внутри всё закрыто.',
      params: { projectId: BOT },
      data: {
        ...SEEN,
        projectId: BOT,
        project: { ...PROJECT, state: 'completed', closed: '20 мая' },
        deeds: [],
      },
    },
    stopped: {
      label: 'Проект остановлен',
      description: 'Причина названа, одна задача осталась открытой.',
      params: { projectId: STOPPED },
      data: {
        ...SEEN,
        projectId: STOPPED,
        project: {
          ...PROJECT,
          state: 'stopped',
          closed: '20 мая',
          reason: 'Заказчик передумал.',
        },
        deeds: [deedExample({ ...CHECK, number: '1' })],
      },
    },
    goalsSilent: {
      label: 'Цели не прочитать',
      description:
        'Проект и задачи прямо в нём на месте; сколько закрытых, не сосчитать.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: [deedExample({ ...CHECK, number: '1' })],
        unread: ['goals'],
        hasClosed: true,
      },
    },
    insideSilent: {
      label: 'Внутрь не заглянуть',
      description: 'Сам проект на месте.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: [],
        unread: ['goals', 'tasks'],
      },
    },
    projectSilent: {
      label: 'Проект не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: STOPPED },
      data: { ...SEEN, projectId: STOPPED },
    },
    noProjects: {
      label: 'Проектов нет',
      description: 'Компания только начинает.',
      params: {},
      data: { empty: true, canStart: false, isMember: false },
    },
    noneForMember: {
      label: 'Проектов нет, смотрит сотрудник',
      description: 'Ни заводить, ни заказывать ему не предлагают.',
      params: {},
      data: { empty: true, canStart: false, isMember: true },
    },
    firstToStart: {
      label: 'Проектов нет, смотрит координатор',
      description: 'Ему предлагают завести первый.',
      params: {},
      data: { empty: true, canStart: true, isMember: true },
    },
  },
});
