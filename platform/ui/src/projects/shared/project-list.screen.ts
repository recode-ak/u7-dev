import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetCurrentUcDef,
  ListAwaitingGoalsUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HaveTaskScreenDef } from '../../reception/shared/have-task.screen';
import { NewProjectScreenDef } from '../run-projects/new-project.screen';
import { CurrentDeedsScreenDef } from '../see-projects/current-deeds.screen';
import { TaskCardScreenDef } from '../see-projects/task-card.screen';
import { WaitingDeedsScreenDef } from '../see-projects/waiting-deeds.screen';
import { CanStart } from './can-start';
import { DeedId, DeedsPage } from './deed-row';
import { deedExample } from './deed-row.example';
import { GoalCardScreenDef } from './goal-card.screen';
import { pageNumber } from './goal-place';
import { IsMember } from './is-member';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectOptionsScreenDef } from './project-options.screen';
import { ProjectsPlace } from './projects-place';

const LIST = (): readonly AnyScreenDef[] => [ProjectListScreenDef];

const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const BOT = '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02';
const QUEUE = '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03';
const COMPANY = '2f6a9d47-8c13-4e5b-a7d0-6b1e4f9c3a85';
const CURRENT = { kind: 'current', id: COMPANY, name: 'Текущие' } as const;
const SEEN = {
  readable: true,
  company: 'Мастерская',
  canStart: false,
  isMember: false,
} as const;

/** Помещается целиком: видны все три ступени. */
const WHOLE = [
  deedExample({ ...CURRENT, number: '1' }),
  deedExample({
    kind: 'task',
    id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
    number: '1.1',
    name: 'Заказать стулья в переговорную',
    words: 'никто не взял',
  }),
  deedExample({
    kind: 'project',
    id: BAKERY,
    number: '2',
    name: 'Сайт пекарни',
  }),
  deedExample({
    kind: 'goal',
    id: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
    goalId: BAKERY,
    number: '2.1',
    name: 'Оплата',
    words: 'ждёт твоей приёмки',
  }),
  deedExample({
    kind: 'goal',
    id: '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10',
    goalId: BAKERY,
    number: '2.2',
    name: 'Форма заказа',
    words: 'в работе',
  }),
  deedExample({
    kind: 'task',
    id: '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64',
    number: '2.2.1',
    name: 'Проверить заказ с телефона на настоящих iPhone и Android',
    words: 'предложена тебе',
  }),
  deedExample({
    kind: 'project',
    id: QUEUE,
    number: '3',
    name: 'Очередь в поликлинику',
  }),
];
/** То же, когда дел много: проекты свёрнуты. */
const FOLDED = [
  deedExample({ ...CURRENT, number: '1', inside: 'внутри 2' }),
  deedExample({
    kind: 'project',
    id: BAKERY,
    number: '2',
    name: 'Сайт пекарни',
    inside: 'внутри 10, ждут тебя 3',
  }),
  deedExample({
    kind: 'project',
    id: BOT,
    number: '3',
    name: 'Бот компании',
    inside: 'внутри 7, ждёт тебя 1',
  }),
];
const LATE = deedExample({
  kind: 'project',
  id: QUEUE,
  number: '16',
  name: 'Очередь в поликлинику',
});

/** «Дела»: «Текущие», проекты и открытое в них одним деревом. */
export const ProjectListScreenDef = ScreenDef.define({
  name: 'projectList',
  label: 'Дела',
  description:
    '«Текущие», проекты компании и открытые дела в них; закрытые проекты — когда их включили или открытых нет.',
  params: v.strictObject({ ...ProjectsPlace, page: pageNumber('дел') }),
  reads: [
    ListProjectsUcDef,
    GetProjectRightsUcDef,
    GetPolisUcDef,
    ListAwaitingGoalsUcDef,
    ListTasksUcDef,
    ListNestedGoalsUcDef,
    GetCurrentUcDef,
  ],
  data: v.object({
    canStart: CanStart,
    isMember: IsMember,
    readable: v.pipe(
      v.boolean(),
      v.description('Ответил ли open-polis; нет — проекты сейчас не прочитать'),
    ),
    company: v.pipe(
      v.optional(v.string()),
      v.description('Чьи дела; нет — имени компании не прочитать'),
    ),
    ...DeedsPage,
    waiting: v.pipe(
      v.optional(v.number()),
      v.description(
        'Сколько дел ждут приёмки или исполнителя; нет — ни одного или не сосчитать',
      ),
    ),
    unread: v.pipe(
      v.optional(v.array(v.picklist(['waiting', 'current', 'goals', 'tasks']))),
      v.description(
        'Чего сейчас не прочитать: сколько ждут, «Текущих», целей или задач внутри; нет — прочитано всё',
      ),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть дело',
      description:
        'Карточка проекта, цели или задачи из строки дерева; «Текущие» — своим экраном.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [
        ProjectCardScreenDef,
        GoalCardScreenDef,
        TaskCardScreenDef,
        CurrentDeedsScreenDef,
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
    waiting: {
      label: 'Кого ждут дела',
      description:
        'Все дела, которых ждут, по группам; число в подписи ставит показ.',
      to: (): readonly AnyScreenDef[] => [WaitingDeedsScreenDef],
    },
    start: {
      label: 'Завести проект',
      description: 'Новый проект компании; кнопку видит координатор.',
      to: (): readonly AnyScreenDef[] => [NewProjectScreenDef],
    },
    wantOrder: {
      label: 'Хочу заказать',
      description:
        'С чем приходят и с кем говорить; сотрудник кнопку не видит.',
      to: (): readonly AnyScreenDef[] => [HaveTaskScreenDef],
    },
    options: {
      label: 'Опции',
      description: 'Порядок проектов и показ закрытых.',
      to: (): readonly AnyScreenDef[] => [ProjectOptionsScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Всё помещается',
      description: 'Три ступени: «Текущие», проекты, цели и задачи.',
      params: {},
      data: { ...SEEN, isMember: true, waiting: 3, deeds: WHOLE },
    },
    folded: {
      label: 'Дел много',
      description: 'Проекты свёрнуты: сколько внутри и сколько ждёт читателя.',
      params: {},
      data: { ...SEEN, waiting: 5, deeds: FOLDED },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description: 'Проектов больше пятнадцати; координатор: все кнопки сразу.',
      params: { page: 2 },
      data: {
        ...SEEN,
        canStart: true,
        isMember: false,
        waiting: 1,
        deeds: [LATE],
        page: 2,
        more: true,
      },
    },
    withClosed: {
      label: 'С закрытыми',
      description: 'Включили в «Опциях»: стоят последними, со словом.',
      params: { closed: true },
      data: {
        ...SEEN,
        isMember: true,
        deeds: [
          deedExample({
            kind: 'project',
            id: BAKERY,
            number: '1',
            name: 'Сайт пекарни',
          }),
          deedExample({
            kind: 'project',
            id: '4b7c9d10-5e2f-4a36-8d1b-9f0e3c6a7b21',
            number: '2',
            name: 'Меню кофейни',
            words: 'выполнен',
          }),
          deedExample({
            kind: 'project',
            id: '5c8d0e21-6f30-4b47-9e2c-0a1f4d7b8c32',
            number: '3',
            name: 'Афиша клуба',
            words: 'остановлен',
          }),
        ],
      },
    },
    noProjects: {
      label: 'Проектов нет',
      description: 'Компания только начинает.',
      params: {},
      data: { ...SEEN, deeds: [] },
    },
    onlyCurrent: {
      label: 'Проектов нет, а «Текущие» есть',
      description: 'Смотрит сотрудник: заказать ему не предлагают.',
      params: {},
      data: { ...SEEN, isMember: true, deeds: [...WHOLE.slice(0, 2)] },
    },
    insideSilent: {
      label: 'Внутрь проектов не заглянуть',
      description: 'Проекты на месте; сколько внутри, не сосчитать.',
      params: {},
      data: {
        ...SEEN,
        deeds: [
          deedExample({
            kind: 'project',
            id: BAKERY,
            number: '1',
            name: 'Сайт пекарни',
          }),
          deedExample({
            kind: 'project',
            id: BOT,
            number: '2',
            name: 'Бот компании',
          }),
        ],
        unread: ['waiting', 'current', 'goals', 'tasks'],
      },
    },
    projectsSilent: {
      label: 'Проекты не прочитать',
      description: '«Текущие» на месте.',
      params: {},
      data: {
        readable: false,
        canStart: false,
        isMember: false,
        deeds: [...WHOLE.slice(0, 2)],
      },
    },
    silent: {
      label: 'Не прочитать ничего',
      description: 'open-polis молчит.',
      params: {},
      data: {
        readable: false,
        canStart: false,
        isMember: false,
        deeds: [],
        unread: ['waiting', 'current', 'goals', 'tasks'],
      },
    },
  },
});
