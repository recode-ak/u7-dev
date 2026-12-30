import {
  AcceptGoalUcDef,
  GetProjectRightsUcDef,
  ReturnGoalUcDef,
} from '@u7-dev/domain/company/contract';
import {
  ListNestedGoalsUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectHistoryScreenDef } from '../see-projects/project-history.screen';
import { ByAgent } from './by-agent';
import { GoalCount } from './goal-count';
import {
  ACCEPT_FIELDS,
  ACCEPT_ORDERED_FIELDS,
  GIVE_BACK_FIELDS,
} from './goal-decision.fields';
import { GoalListScreenDef } from './goal-list.screen';
import { GoalOptionsScreenDef } from './goal-options.screen';
import { GoalPlace } from './goal-place';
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
  number: v.pipe(v.number(), v.description('Которая по плану')),
  name: v.pipe(v.string(), v.description('Имя цели')),
  state: v.pipe(
    v.picklist(['open', 'completed', 'stopped']),
    v.description('Открыта, выполнена или остановлена'),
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
  goals: v.pipe(
    v.optional(GoalCount),
    v.description('Счёт целей внутри этой; нет — их не заводили'),
  ),
});

const Outer = v.object({
  goalId: F.uuid('цели или проекта, внутри которого стоит внешняя'),
  projectId: F.uuid('внешней цели'),
  name: v.pipe(v.string(), v.description('Имя внешней цели')),
});

const BAKERY = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const ORDER = '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10';
const PAYMENT = '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21';
const DELIVERY = '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32';
const RECEIPT = 'c7a5d203-4e9b-4f18-a246-8b1d3e6f9c43';
const SUBMITTED = {
  projectId: PAYMENT,
  number: 2,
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
const SEEN = { canAccept: false, ordered: true, total: 3 } as const;

/**
 * Цель внутри проекта или другой цели: что обещали, что готово и решение о ней.
 * Без `projectId` — первая по порядку: раздел открывается сразу карточкой, а
 * список — кнопкой.
 */
export const GoalCardScreenDef = ScreenDef.define({
  name: 'goalCard',
  label: 'Цель',
  description:
    'Что обещали, что готово и где посмотреть; принимающий принимает или возвращает.',
  params: v.strictObject(GoalPlace),
  reads: [ListNestedGoalsUcDef, GetProjectRightsUcDef],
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
    outer: v.pipe(
      v.optional(Outer),
      v.description('Внешняя цель; нет — эта стоит прямо в проекте'),
    ),
    previous: v.pipe(
      v.optional(F.uuid('цели')),
      v.description('Цель перед этой; нет — эта первая'),
    ),
    next: v.pipe(
      v.optional(F.uuid('цели')),
      v.description('Цель после этой; нет — эта последняя'),
    ),
    waiting: v.pipe(
      v.optional(F.uuid('цели')),
      v.description('Другая цель рядом, которая ждёт приёмки; нет — таких нет'),
    ),
  }),
  actions: {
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
    previous: { label: '« Пред.', description: 'Предыдущая цель.', to: CARD },
    next: { label: 'След. »', description: 'Следующая цель.', to: CARD },
    list: {
      label: 'Все цели',
      description: 'Список, и закрытые тоже.',
      to: (): readonly AnyScreenDef[] => [GoalListScreenDef],
    },
    options: {
      label: 'Опции',
      description: 'Порядок и показ закрытых.',
      to: (): readonly AnyScreenDef[] => [GoalOptionsScreenDef],
    },
    inside: {
      label: 'Цели внутри',
      description: 'Карточки целей внутри этой, первой — та, что ждёт приёмки.',
      to: CARD,
    },
    outer: {
      label: 'К внешней цели',
      description: 'Карточка цели, внутри которой стоит эта.',
      to: CARD,
    },
    history: {
      label: 'История',
      description: 'Что меняли в цели, когда сдавали и возвращали.',
      to: (): readonly AnyScreenDef[] => [ProjectHistoryScreenDef],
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
      data: { ...SEEN, canAccept: true, goal: SUBMITTED, next: DELIVERY },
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
      data: { ...SEEN, goal: SUBMITTED, next: DELIVERY },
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
          number: 2,
          name: 'Оплата',
          state: 'open',
          step: 'started',
          result: SUBMITTED.result,
          check: SUBMITTED.check,
          manager: 'Нурлан',
          managerLeft: true,
          remark: 'Чек не приходит.',
        },
        previous: RECEIPT,
        next: DELIVERY,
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
          number: 1,
          name: 'Форма заказа',
          state: 'open',
          step: 'started',
          result: 'Покупатель заказывает хлеб с телефона.',
          managerLeft: false,
          goals: { accepted: 1, done: 1, submitted: 1, started: 0, total: 4 },
        },
        next: PAYMENT,
      },
    },
    inside: {
      label: 'Цель внутри цели',
      description: 'Названа внешняя, к ней можно вернуться.',
      params: { goalId: ORDER },
      data: {
        ...SEEN,
        canAccept: true,
        total: 1,
        goal: { ...SUBMITTED, projectId: RECEIPT, number: 1, name: 'Чек' },
        outer: { goalId: BAKERY, projectId: ORDER, name: 'Форма заказа' },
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
        previous: DELIVERY,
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
          number: 3,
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
      data: { ...SEEN, total: 0 },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params: { goalId: BAKERY },
      data: { canAccept: false, ordered: false },
    },
  },
});
