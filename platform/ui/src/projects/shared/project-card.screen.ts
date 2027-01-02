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
import { CurrentDeedsScreenDef } from '../see-projects/current-deeds.screen';
import { DaySummariesScreenDef } from '../see-projects/day-summaries.screen';
import { TaskCardScreenDef } from '../see-projects/task-card.screen';
import { WholeTreeScreenDef } from '../see-projects/whole-tree.screen';
import { CanStart } from './can-start';
import { DeedId, DeedRow, DeedsUnread } from './deed-row';
import { GoalCardScreenDef } from './goal-card.screen';
import { pageNumber } from './goal-place';
import { IsMember } from './is-member';
import { ProjectFacts } from './project-facts';
import { ProjectListScreenDef } from './project-list.screen';
import { ProjectMoreScreenDef } from './project-more.screen';
import { ProjectsPlace } from './projects-place';

const CARD = (): readonly AnyScreenDef[] => [ProjectCardScreenDef];

/** Закрытые не в счёт: карточка говорит о том, что ещё идёт. */
const GoalsInside = v.object({
  open: v.pipe(v.number(), v.description('Сколько открыто')),
  submitted: v.pipe(
    v.optional(v.number()),
    v.description('Сколько из них ждут приёмки; нет — ни одной'),
  ),
});

const DeedRowBrief = v.object({ name: DeedRow.name, words: DeedRow.words });

/** Задачи проекта и его цели — одним списком: у каждой строки своя кнопка. */
const Deed = v.object({
  ...DeedRow,
  group: v.pipe(
    v.picklist(['tasks', 'goals']),
    v.description('Открытая задача прямо в проекте или открытая цель'),
  ),
  inside: v.pipe(
    v.optional(GoalsInside),
    v.description('Цели прямо внутри цели; нет — открытых там нет'),
  ),
  tasks: v.pipe(
    v.optional(v.array(DeedRowBrief)),
    v.description('Первые открытые задачи цели; нет — их нет или не прочитать'),
  ),
  moreTasks: v.pipe(
    v.optional(v.number()),
    v.description('Сколько ещё открытых задач у цели; нет — показаны все'),
  ),
});

const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const BOT = '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02';
const STOPPED = '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03';
const PROJECT = {
  name: 'Сайт пекарни',
  result: 'Заказы приходят с сайта, а не по телефону.',
  customer: 'Пекарня',
  manager: 'Нурлан',
  managerLeft: false,
  state: 'open',
  due: '1 июня',
  dueMoves: 0,
  goals: { accepted: 1, done: 0, submitted: 1, started: 1, total: 3 },
  company: 'Мастерская',
} as const;
const OWN = {
  name: 'Бот компании',
  result: 'Люди приходят к нам через бота.',
  managerLeft: false,
  state: 'open',
  dueMoves: 0,
  company: 'Мастерская',
} as const;
const SEEN = { empty: false, canStart: false, isMember: false } as const;
const TASKS = [
  {
    id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
    group: 'tasks',
    name: 'Проверить заказ с телефона на настоящих iPhone и Android',
    words: 'никто не взял',
    line: '– Проверить заказ с телефона на настоящих iPho… — никто не взял',
  },
] as const;
const GOALS = [
  {
    id: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
    group: 'goals',
    number: 2,
    name: 'Оплата',
    words: 'ждёт твоей приёмки',
    line: '2. 🎯 Оплата — ждёт твоей приёмки',
  },
  {
    id: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
    group: 'goals',
    number: 3,
    name: 'Доставка',
    words: 'в работе',
    line: '3. 🎯 Доставка — в работе',
  },
] as const;
/** Третья задача цели — чтобы было что не показать. */
const DELIVERY_TASKS = {
  tasks: [
    { name: 'Показать курьеру адрес', words: 'делает Данияр' },
    { name: 'Разобрать письма пекарни', words: 'ведёт агент' },
    { name: 'Договориться с курьерами', words: 'никто не взял' },
  ],
  moreTasks: 2,
} as const;

/**
 * Проект: что получится, для кого, кто ведёт и что внутри открыто, с чьим
 * ходом. Без `projectId` — первый: так открывают и раздел, и прежние сообщения.
 */
export const ProjectCardScreenDef = ScreenDef.define({
  name: 'projectCard',
  label: 'Проект',
  description:
    'Результат, заказчик, кто ведёт, срок, открытые цели и задачи со словом, чей ход.',
  params: v.strictObject({
    ...ProjectsPlace,
    projectId: v.optional(F.uuid('проекта')),
    page: pageNumber('целей проекта'),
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
          ...ProjectFacts,
          company: v.pipe(
            v.string(),
            v.description('Чей проект: она и заказчик, если делают для себя'),
          ),
          result: v.pipe(v.string(), v.description('Что получится')),
          manager: v.pipe(
            v.optional(v.string()),
            v.description('Кто ведёт; нет — имени не прочитать'),
          ),
          managerLeft: v.pipe(
            v.boolean(),
            v.description('Ведущий вышел из компании'),
          ),
          dueMoves: v.pipe(
            v.number(),
            v.description('Сколько раз переносили срок проекта'),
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
    deeds: v.pipe(
      v.optional(v.array(Deed)),
      v.description(
        'Открытые задачи прямо в проекте, за ними страница открытых целей; нет — их нет',
      ),
    ),
    moreTasks: v.pipe(
      v.optional(v.number()),
      v.description(
        'Сколько ещё открытых задач прямо в проекте; нет — показаны все',
      ),
    ),
    page: v.pipe(
      v.optional(v.number()),
      v.description('Какая это страница целей, с единицы; нет — она одна'),
    ),
    more: v.pipe(
      v.optional(v.literal(true)),
      v.description('Есть и следующая страница целей'),
    ),
    finished: v.pipe(
      v.optional(
        v.object({
          goals: v.optional(v.number()),
          tasks: v.optional(v.number()),
        }),
      ),
      v.description(
        'Сколько целей проекта и задач в нём и в этих целях закрыто; снятые не в счёт; нуля нет',
      ),
    ),
    beyond: v.pipe(
      v.optional(v.literal(true)),
      v.description(
        'Открыто больше, чем помещается на одну карточку, или есть открытое глубже целей проекта; нет — видно всё или не прочитать',
      ),
    ),
    unread: DeedsUnread,
  }),
  actions: {
    open: {
      label: 'Открыть дело',
      description: 'Карточка задачи или цели из строки списка.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [TaskCardScreenDef, GoalCardScreenDef],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница целей.',
      to: CARD,
    },
    more: {
      label: 'Ещё целей',
      description: 'Следующая страница целей.',
      to: CARD,
    },
    days: {
      label: 'Итоги дней',
      description: 'Что сделали за последний день; прежние листают.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    wholeTree: {
      label: 'Всё дерево',
      description:
        'Все открытые цели и задачи с номерами; кнопка видна, когда на карточку они не поместились.',
      to: (): readonly AnyScreenDef[] => [WholeTreeScreenDef],
    },
    about: {
      label: 'Ещё о проекте',
      description: 'Работы, история, все цели и правка.',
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
      description:
        'Задача прямо в нём и две цели; у второй задач больше, чем видно.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: [
          ...TASKS,
          { ...GOALS[0], inside: { open: 1 } },
          {
            ...GOALS[1],
            inside: { open: 2, submitted: 1 },
            ...DELIVERY_TASKS,
          },
        ],
        finished: { goals: 8, tasks: 11 },
        beyond: true,
      },
    },
    firstPage: {
      label: 'Целей на две страницы',
      description:
        'Можно дальше; для краткости в примере одна строка. Задачи тоже не все.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: [...TASKS, GOALS[0]],
        moreTasks: 3,
        page: 1,
        more: true,
        finished: { tasks: 1 },
        beyond: true,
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
        deeds: [{ ...GOALS[1], number: 9, line: '9. 🎯 Доставка — в работе' }],
        page: 2,
        more: true,
        finished: { goals: 1 },
        beyond: true,
      },
    },
    moved: {
      label: 'Срок переносили, ведущий ушёл',
      description: 'Цель сдана и ждёт приёмки.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: { ...PROJECT, managerLeft: true, dueMoves: 2 },
        deeds: [
          {
            ...GOALS[0],
            words: 'ждёт приёмки',
            line: '2. 🎯 Оплата — ждёт приёмки',
          },
        ],
      },
    },
    fresh: {
      label: 'Только завели',
      description:
        'Проект для себя: ни целей, ни задач, ни срока, имени не прочитать.',
      params: { projectId: BOT },
      data: { ...SEEN, projectId: BOT, project: OWN },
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
        deeds: [...TASKS],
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
      },
    },
    outsideStopped: {
      label: 'Цель из «Текущих» остановлена',
      description: 'Причина названа.',
      params: { projectId: BOT },
      data: {
        ...SEEN,
        projectId: BOT,
        project: {
          ...OWN,
          name: 'Навести порядок в витрине',
          state: 'stopped',
          closed: '20 мая',
          reason: 'Витрину убрали.',
        },
        current: true,
      },
    },
    allDone: {
      label: 'Открытых дел нет',
      description: 'Всё внутри закрыто, сам проект ещё идёт.',
      params: { projectId: BOT },
      data: {
        ...SEEN,
        projectId: BOT,
        project: {
          ...OWN,
          goals: { accepted: 2, done: 0, submitted: 0, started: 0, total: 2 },
        },
        finished: { goals: 2 },
      },
    },
    completed: {
      label: 'Проект выполнен',
      description: 'Одну цель приняли, другую закрыло приложение.',
      params: { projectId: BOT },
      data: {
        ...SEEN,
        projectId: BOT,
        project: {
          ...PROJECT,
          state: 'completed',
          closed: '20 мая',
          goals: { accepted: 1, done: 1, submitted: 0, started: 0, total: 2 },
        },
      },
    },
    stopped: {
      label: 'Проект остановлен',
      description: 'Причина названа, две цели не закончены.',
      params: { projectId: STOPPED },
      data: {
        ...SEEN,
        projectId: STOPPED,
        project: {
          ...PROJECT,
          state: 'stopped',
          closed: '20 мая',
          reason: 'Заказчик передумал.',
          dueMoves: 1,
        },
      },
    },
    dueDropped: {
      label: 'Срок сняли',
      description: 'Срок был, теперь его нет.',
      params: { projectId: BOT },
      data: { ...SEEN, projectId: BOT, project: { ...OWN, dueMoves: 1 } },
    },
    goalsSilent: {
      label: 'Цели не прочитать',
      description: 'Проект и задачи прямо в нём на месте.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: [...TASKS],
        unread: ['goals'],
      },
    },
    tasksSilent: {
      label: 'Задачи не прочитать',
      description: 'Проект и цели на месте.',
      params: { projectId: BAKERY },
      data: {
        ...SEEN,
        projectId: BAKERY,
        project: PROJECT,
        deeds: [...GOALS],
        finished: { goals: 1 },
        unread: ['tasks'],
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
