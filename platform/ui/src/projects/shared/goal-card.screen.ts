import {
  AcceptGoalUcDef,
  GetProjectRightsUcDef,
  ReturnGoalUcDef,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ClosedDeedsScreenDef } from '../see-projects/closed-deeds.screen';
import { ProjectHistoryScreenDef } from '../see-projects/project-history.screen';
import { TaskCardScreenDef } from '../see-projects/task-card.screen';
import { ByAgent } from './by-agent';
import { DeedAbove, DeedPath } from './deed-path';
import { ClosedInside, DeedId, DeedsPage, DeedsUnread } from './deed-row';
import { deedExample } from './deed-row.example';
import {
  ACCEPT_FIELDS,
  ACCEPT_ORDERED_FIELDS,
  GIVE_BACK_FIELDS,
} from './goal-decision.fields';
import { GoalPlace } from './goal-place';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectListScreenDef } from './project-list.screen';

const CARD = (): readonly AnyScreenDef[] => [GoalCardScreenDef];

/** Проект могли передать другой компании, пока человек писал: тогда — к списку. */
const DECIDED = (): readonly AnyScreenDef[] => [
  GoalCardScreenDef,
  ProjectListScreenDef,
];

const FOREVER = {
  label: 'Принять цель?',
  description: 'Отменить приёмку нельзя: доделка будет новой целью.',
} as const;

const said = (what: string) =>
  v.pipe(v.optional(v.string()), v.description(what));

const Goal = v.object({
  projectId: v.pipe(F.uuid('цели'), v.description('Какая это цель')),
  name: v.pipe(v.string(), v.description('Имя цели')),
  state: v.pipe(
    v.picklist(['open', 'completed', 'stopped']),
    v.description('Открыта, выполнена или остановлена'),
  ),
  yours: v.pipe(
    v.optional(v.literal(true)),
    v.description('Сдана и ждёт решения того, кто смотрит; нет — не его'),
  ),
  step: v.pipe(
    v.picklist(['next', 'started', 'submitted', 'accepted', 'done']),
    v.description(
      'Впереди, идёт, сдана и ждёт приёмки, принята, закрыта приложением без приёмки; у остановленной — на чём стояла',
    ),
  ),
  result: v.pipe(v.string(), v.description('Что обещали')),
  check: said('Как проверить, что готово; нет — не сказано'),
  due: said('Срок, день словами; нет — не называли'),
  manager: said('Кто ведёт; нет — имени не прочитать'),
  managerLeft: v.pipe(v.boolean(), v.description('Ведущий вышел из компании')),
  ready: said('Что готово; нет — не сдавали'),
  where: said('Где посмотреть готовое; нет — не сдавали'),
  ...ByAgent,
  remark: said('Что просили доделать в последний раз; нет — не возвращали'),
  words: said('Слова приёмки; нет — не приняли'),
  outcome: said(
    'Чем кончилось: слова того, кто закрыл без приёмки; нет — не сказал',
  ),
  acceptedFor: said('С чьих слов приняли; нет — проверили сами'),
  reason: said('Почему остановили; нет — не останавливали'),
});

const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const ORDER = '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10';
const PAYMENT = '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21';
const DELIVERY = '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32';
const FIELDS = 'd23f0824-128b-4f33-8c5c-7fd0a6a3a450';
const RECEIPT = 'c7a5d203-4e9b-4f18-a246-8b1d3e6f9c43';
const SUBMITTED = {
  projectId: PAYMENT,
  name: 'Оплата',
  state: 'open',
  step: 'submitted',
  result: 'Заказ оплачивают сразу.',
  check: 'Оплатить заказ картой.',
  due: '1 марта',
  manager: 'Нурлан',
  managerLeft: false,
  ready: 'Платят картой.',
  where: 'На сайте, в корзине.',
} as const;
const PROJECT = { kind: 'project', name: 'Сайт пекарни' } as const;
const SEEN = {
  canAccept: false,
  ordered: true,
  total: 3,
  path: [PROJECT],
  above: { projectId: BAKERY },
} as const;
const CHECK = {
  kind: 'task',
  id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
  name: 'Проверить заказ с телефона на настоящих iPhone и Android',
  words: 'никто не взял',
} as const;
/** Три ступени под целью `ORDER`. */
const DEEDS = [
  deedExample({
    kind: 'goal',
    id: RECEIPT,
    goalId: ORDER,
    number: '1',
    name: 'Чек',
    words: 'ждёт твоей приёмки',
  }),
  deedExample({
    kind: 'goal',
    id: FIELDS,
    goalId: ORDER,
    number: '2',
    name: 'Поля формы',
    words: 'в работе',
  }),
  deedExample({
    kind: 'goal',
    id: '36f675cc-81e7-4ef5-a8e2-5d940ed90475',
    goalId: FIELDS,
    number: '2.1',
    name: 'Телефон',
    words: 'в работе',
  }),
  deedExample({
    kind: 'task',
    id: '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64',
    number: '2.1.1',
    name: 'Маска номера',
    words: 'ведёт агент',
  }),
  deedExample({ ...CHECK, number: '3' }),
];

/**
 * Цель внутри проекта или другой цели: что обещали, что готово, решение о ней и
 * дела внутри. Без `projectId` — первая по порядку: так открывают цели проекта.
 */
export const GoalCardScreenDef = ScreenDef.define({
  name: 'goalCard',
  label: 'Цель',
  description:
    'Что обещали, что готово и дерево открытых целей и задач внутри; принимающий принимает или возвращает.',
  params: v.strictObject(GoalPlace),
  reads: [
    ListNestedGoalsUcDef,
    GetProjectRightsUcDef,
    ListTasksUcDef,
    GetProjectUcDef,
  ],
  data: v.object({
    canAccept: v.pipe(
      v.boolean(),
      v.description('Может ли человек решать об этой цели'),
    ),
    ordered: v.pipe(
      v.boolean(),
      v.description(
        'Спрашивать ли, кто проверил: есть заказчик и не назван принимающий',
      ),
    ),
    total: v.pipe(
      v.optional(v.number()),
      v.description('Сколько целей рядом с этой; нет — не прочитать'),
    ),
    goal: v.pipe(
      v.optional(Goal),
      v.description('Цель; нет — показывать нечего'),
    ),
    path: v.pipe(
      v.optional(DeedPath),
      v.description('Где стоит; нет — показывать нечего'),
    ),
    above: v.pipe(
      v.optional(DeedAbove),
      v.description('Куда вверх; нет — показывать нечего'),
    ),
    ...DeedsPage,
    unread: DeedsUnread,
    ...ClosedInside,
    waiting: v.pipe(
      v.optional(F.uuid('цели')),
      v.description('Другая цель рядом, которая ждёт приёмки; нет — таких нет'),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть дело',
      description: 'Карточка цели или задачи из строки дерева.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [GoalCardScreenDef, TaskCardScreenDef],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница дел внутри цели.',
      to: CARD,
    },
    more: {
      label: 'Ещё дела',
      description: 'Следующая страница дел внутри цели.',
      to: CARD,
    },
    accept: {
      label: 'Принять',
      description:
        'Кто проверил, не спрашиваем: заказчика нет или назван принимающий.',
      uc: AcceptGoalUcDef,
      fields: ACCEPT_FIELDS,
      confirm: FOREVER,
      to: DECIDED,
    },
    acceptOrdered: {
      label: 'Принять',
      description: 'Проект на заказ: ещё и кто проверил.',
      uc: AcceptGoalUcDef,
      fields: ACCEPT_ORDERED_FIELDS,
      confirm: FOREVER,
      to: DECIDED,
    },
    giveBack: {
      label: 'Вернуть',
      description: 'Не готово: цель снова в работе.',
      uc: ReturnGoalUcDef,
      fields: GIVE_BACK_FIELDS,
      to: DECIDED,
    },
    closed: {
      label: 'Закрытые',
      description: 'Закрытые цели и задачи внутри, на любой глубине.',
      to: (): readonly AnyScreenDef[] => [ClosedDeedsScreenDef],
    },
    history: {
      label: 'История',
      description: 'Что меняли в цели, когда сдавали и возвращали.',
      to: (): readonly AnyScreenDef[] => [ProjectHistoryScreenDef],
    },
    toGoal: {
      label: 'К цели',
      description:
        'Карточка цели, внутри которой стоит эта; цель из «Текущих» открывает карточка проекта.',
      to: (): readonly AnyScreenDef[] => [
        GoalCardScreenDef,
        ProjectCardScreenDef,
      ],
    },
    toProject: {
      label: 'К проекту',
      description: 'Карточка проекта, в котором стоит цель.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    all: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
  },
  catches: [
    ProjectErrors.NOT_FOUND,
    ProjectErrors.NOT_NESTED,
    ProjectErrors.CLOSED,
    ProjectErrors.GOAL_WRONG_STATE,
    ProjectErrors.INSIDE_OPEN,
    ProjectErrors.CUSTOMER_ABSENT,
    ProjectErrors.ACCEPTOR_DECIDES,
    CoreErrors.ACCESS_DENIED,
    CoreErrors.SERVICE_UNAVAILABLE,
  ],
  notes: {
    accepted: {
      label: 'Готово, цель «{name}» принята.',
      description: 'Приёмка записана.',
      data: v.object({
        name: v.pipe(v.string(), v.description('Имя цели')),
      }),
    },
    returned: {
      label: 'Готово, цель «{name}» снова в работе.',
      description: 'Возврат записан.',
      data: v.object({
        name: v.pipe(v.string(), v.description('Имя цели')),
      }),
    },
    goalClosed: {
      label: 'Цель уже закрыта, решать поздно.',
      description: 'Цель приняли или остановили, пока человек писал.',
    },
    projectGone: {
      label: 'Проект теперь не у нашей компании, ничего не записано.',
      description: 'Проект передали, пока человек писал.',
    },
    decided: {
      label: 'Цель уже не ждёт приёмки.',
      description: 'Цель вернули, пока человек писал.',
    },
    insideOpen: {
      label: 'Внутри цели ещё не всё закончено, принять пока нельзя.',
      description: 'У сданной цели осталась открытая задача.',
    },
    noCustomer: {
      label: 'Заказчика у проекта больше нет. Прими цель от себя.',
      description: 'Заказчика сняли, пока человек писал.',
    },
    acceptorNamed: {
      label: 'У цели назвали принимающего, решать теперь ему.',
      description: 'Принимающего назвали, пока человек писал.',
    },
    notYours: {
      label: 'О цели решает теперь другой, ничего не записано.',
      description: 'Сменился тот, кто принимает, пока человек писал.',
    },
    decisionUnknown: {
      label: 'Не знаю, записалось ли. Подожди полминуты и открой цель снова.',
      description: 'open-polis не ответил: записано ли решение, неизвестно.',
    },
  },
  examples: {
    toDecide: {
      label: 'Ждёт приёмки, смотрит принимающий',
      description: 'Можно принять или вернуть.',
      params: { goalId: BAKERY },
      data: {
        ...SEEN,
        canAccept: true,
        goal: { ...SUBMITTED, yours: true },
      },
    },
    own: {
      label: 'Ждёт приёмки, проект для себя',
      description: 'Кто проверил, не спрашивают.',
      params: { goalId: BAKERY },
      data: { ...SEEN, ordered: false, canAccept: true, goal: SUBMITTED },
    },
    seen: {
      label: 'Ждёт приёмки, смотрит посторонний',
      description: 'Решать ему не предлагают.',
      params: { goalId: BAKERY },
      data: { ...SEEN, goal: SUBMITTED },
    },
    byAgent: {
      label: 'Сдал агент',
      description: 'Видно, по чьему поручению; решает всё равно человек.',
      params: { goalId: BAKERY },
      data: {
        ...SEEN,
        canAccept: true,
        goal: { ...SUBMITTED, agentFor: 'Нурлан' },
      },
    },
    byAgentUnknown: {
      label: 'Сдал агент, имени не прочитать',
      description: 'Чьё поручение, не узнать, но что сдал агент — видно.',
      params: { goalId: BAKERY },
      data: { ...SEEN, goal: { ...SUBMITTED, agentForUnknown: true } },
    },
    returned: {
      label: 'Вернули доделать',
      description: 'Замечание на виду, прежняя сдача уже не в счёт.',
      params: { goalId: BAKERY, projectId: PAYMENT },
      data: {
        ...SEEN,
        goal: {
          projectId: PAYMENT,
          name: 'Оплата',
          state: 'open',
          step: 'started',
          result: SUBMITTED.result,
          check: SUBMITTED.check,
          manager: 'Нурлан',
          managerLeft: true,
          remark: 'Чек не приходит.',
        },
      },
    },
    withGoals: {
      label: 'Внутри есть свои цели',
      description: 'Как проверить, не сказано; имени ведущего не прочитать.',
      params: { goalId: BAKERY },
      data: {
        ...SEEN,
        goal: {
          projectId: ORDER,
          name: 'Форма заказа',
          state: 'open',
          step: 'started',
          result: 'Покупатель заказывает хлеб с телефона.',
          managerLeft: false,
        },
        deeds: DEEDS,
      },
    },
    decideFolded: {
      label: 'Ждёт приёмки, внутри много дел',
      description: 'Одна ступень; решает тот, кто смотрит.',
      params: { goalId: BAKERY, projectId: PAYMENT },
      data: {
        ...SEEN,
        canAccept: true,
        goal: { ...SUBMITTED, yours: true },
        deeds: [
          deedExample({
            kind: 'goal',
            id: RECEIPT,
            goalId: PAYMENT,
            number: '1',
            name: 'Чек',
            words: 'принята',
            inside: 'внутри 15, ждёт тебя 1',
          }),
          deedExample({ ...CHECK, number: '2' }),
        ],
        hasClosed: true,
        closedCount: 5,
      },
    },
    lastPage: {
      label: 'Последняя страница дел',
      description: 'Дел внутри больше пятнадцати; можно вернуться к первым.',
      params: { goalId: BAKERY, projectId: PAYMENT, page: 2 },
      data: {
        ...SEEN,
        goal: SUBMITTED,
        deeds: [deedExample({ ...CHECK, number: '16' })],
        page: 2,
      },
    },
    unread: {
      label: 'Внутрь не заглянуть',
      description: 'Сама цель прочиталась, а цели и задачи в ней — нет.',
      params: { goalId: BAKERY },
      data: {
        ...SEEN,
        goal: SUBMITTED,
        deeds: [],
        unread: ['goals', 'tasks'],
      },
    },
    inside: {
      label: 'Цель внутри цели',
      description: 'Путь из двух ступеней, вверх — к внешней цели.',
      params: { goalId: ORDER },
      data: {
        ...SEEN,
        canAccept: true,
        total: 1,
        goal: { ...SUBMITTED, projectId: RECEIPT, name: 'Чек' },
        path: [PROJECT, { kind: 'goal', name: 'Форма заказа' }],
        above: { goalId: BAKERY, projectId: ORDER },
      },
    },
    inCurrent: {
      label: 'В цели из «Текущих»',
      description: 'Проекта выше нет: вверх — к ней.',
      params: { goalId: BAKERY },
      data: {
        ...SEEN,
        goal: SUBMITTED,
        path: [{ kind: 'goal', name: 'Навести порядок в витрине' }],
        above: { projectId: BAKERY, current: true },
      },
    },
    accepted: {
      label: 'Принята',
      description: 'Со слов заказчика.',
      params: { goalId: BAKERY, projectId: PAYMENT, closed: true },
      data: {
        ...SEEN,
        goal: {
          ...SUBMITTED,
          state: 'completed',
          step: 'accepted',
          words: 'Оплатили булку картой.',
          acceptedFor: 'Пекарня',
        },
      },
    },
    done: {
      label: 'Закрыло приложение',
      description: 'Сделана, но её никто не принимал.',
      params: { goalId: BAKERY, projectId: DELIVERY },
      data: {
        ...SEEN,
        goal: {
          projectId: DELIVERY,
          name: 'Доставка',
          state: 'completed',
          step: 'done',
          result: 'Курьер видит адрес.',
          manager: 'Нурлан',
          managerLeft: false,
          outcome: 'Влили.',
        },
      },
    },
    unfinished: {
      label: 'Остановлена сданной',
      description: 'Видно, на чём стояла; приёмки уже не ждут.',
      params: { goalId: BAKERY, projectId: PAYMENT },
      data: {
        ...SEEN,
        goal: {
          ...SUBMITTED,
          state: 'stopped',
          reason: 'Заказчик передумал.',
        },
      },
    },
    none: {
      label: 'Целей нет',
      description: 'Внутри ничего не заводили.',
      params: { goalId: BAKERY },
      data: { canAccept: false, ordered: false, total: 0 },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params: { goalId: BAKERY },
      data: { canAccept: false, ordered: false },
    },
  },
});
