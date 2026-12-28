import {
  AcceptGoalUcDef,
  GetProjectRightsUcDef,
  GoalTaskKind,
  ReturnGoalUcDef,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, F } from 'dmg-core';
import { type AnyScreenDef, PlugDef } from 'dmg-ui';
import { TaskKindSocketDef } from 'open-polis/tasks-ui';
import * as v from 'valibot';
import {
  ACCEPT_FIELDS,
  ACCEPT_ORDERED_FIELDS,
  GIVE_BACK_FIELDS,
} from '../shared/goal-decision.fields';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { GoalStanding } from './goal-facts';

/** Решали не здесь, пока человек читал карточку. */
const LATE = [
  {
    error: ProjectErrors.NOT_FOUND,
    note: 'Проект теперь не у нашей компании, ничего не записано.',
  },
  {
    error: ProjectErrors.CLOSED,
    note: 'Цель «{name}» уже закрыта, решать поздно.',
  },
  {
    error: ProjectErrors.NOT_NESTED,
    note: 'Цель «{name}» уже не ждёт приёмки.',
  },
  {
    error: ProjectErrors.GOAL_WRONG_STATE,
    note: 'Цель «{name}» уже не ждёт приёмки.',
  },
  {
    error: CoreErrors.ACCESS_DENIED,
    note: 'О цели «{name}» решает теперь другой, ничего не записано.',
  },
  {
    error: CoreErrors.SERVICE_UNAVAILABLE,
    note: 'Не знаю, записалось ли. Подожди полминуты и открой «На мне» снова.',
  },
];

/** Возврату открытое внутри не мешает. */
const ACCEPT_LATE = [
  ...LATE,
  {
    error: ProjectErrors.INSIDE_OPEN,
    note: 'Внутри цели «{name}» ещё не всё закончено, принять пока нельзя.',
  },
];

const ACCEPT = {
  label: 'Принять',
  effect: 'цель принята, отменить нельзя',
  uc: AcceptGoalUcDef,
  confirm: {
    label: 'Принять цель?',
    description: 'Отменить приёмку нельзя: доделка будет новой целью.',
  },
  done: 'Готово, цель «{name}» принята.',
} as const;

/** Карточка «Принять цель» в «На мне». */
export const AcceptGoalPlugDef = PlugDef.define({
  name: 'acceptGoalTask',
  label: 'Принять цель',
  description: 'Сданная цель ждёт решения того, кто её принимает.',
  socket: TaskKindSocketDef,
  key: GoalTaskKind.accept,
  reads: [GetProjectUcDef, GetProjectRightsUcDef],
  data: v.object({
    projectId: F.uuid('цели'),
    ...GoalStanding,
    ordered: v.pipe(
      v.boolean(),
      v.description(
        'Спрашивать ли, кто проверил: есть заказчик и не назван принимающий',
      ),
    ),
    result: v.pipe(v.string(), v.description('Что обещали')),
    check: v.pipe(
      v.optional(v.string()),
      v.description('Как проверить, что готово; нет — не сказано'),
    ),
    ready: v.pipe(v.string(), v.description('Что готово')),
    where: v.pipe(v.string(), v.description('Где посмотреть готовое')),
  }),
  texts: {
    title: 'Прими цель «{name}»',
    lines: [
      'Обещали: {result}',
      { when: 'check', text: 'Как проверить: {check}' },
      'Готово: {ready}',
      'Где посмотреть: {where}',
    ],
    facts: ['Проект: {project}'],
    notice: 'прими цель «{name}», проект «{project}»',
  },
  variants: {
    accept: {
      ...ACCEPT,
      description:
        'Кто проверил, не спрашиваем: заказчика нет или назван принимающий.',
      fields: ACCEPT_FIELDS,
      catches: ACCEPT_LATE,
    },
    acceptOrdered: {
      ...ACCEPT,
      description: 'Проект на заказ: ещё и кто проверил.',
      fields: ACCEPT_ORDERED_FIELDS,
      catches: [
        ...ACCEPT_LATE,
        {
          error: ProjectErrors.CUSTOMER_ABSENT,
          note: 'Заказчика у проекта больше нет. Прими цель от себя.',
        },
        {
          error: ProjectErrors.ACCEPTOR_DECIDES,
          note: 'У цели назвали принимающего, решать теперь ему.',
        },
      ],
    },
    giveBack: {
      label: 'Вернуть',
      description: 'Не готово: цель снова в работе.',
      effect: 'цель снова в работе',
      uc: ReturnGoalUcDef,
      fields: GIVE_BACK_FIELDS,
      done: 'Готово, цель «{name}» снова в работе.',
      catches: LATE,
    },
    project: {
      label: 'К проекту',
      description: 'Карточка проекта, где эта цель.',
      effect: 'посмотреть проект целиком',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
  },
});
