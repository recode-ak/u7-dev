import {
  AcceptStageUcDef,
  GetProjectRightsUcDef,
  ReturnStageUcDef,
  StageTaskKind,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, F } from 'dmg-core';
import { type AnyScreenDef, PlugDef } from 'dmg-ui';
import { TaskKindSocketDef } from 'open-polis/tasks-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import {
  ACCEPT_FIELDS,
  ACCEPT_ORDERED_FIELDS,
  GIVE_BACK_FIELDS,
} from '../shared/stage-decision.fields';
import { StageNumber } from '../shared/stage-place';

/** Решали не здесь, пока человек читал карточку. */
const LATE = [
  {
    error: ProjectErrors.NOT_FOUND,
    note: 'Проект теперь не у нашей компании, ничего не записано.',
  },
  {
    error: ProjectErrors.CLOSED,
    note: 'Проект уже закрыт, решать о стадии поздно.',
  },
  {
    error: ProjectErrors.STAGE_NOT_FOUND,
    note: 'Стадия «{name}» уже не ждёт приёмки.',
  },
  {
    error: ProjectErrors.STAGE_WRONG_STATE,
    note: 'Стадия «{name}» уже не ждёт приёмки.',
  },
  {
    error: CoreErrors.ACCESS_DENIED,
    note: 'О стадии «{name}» решает теперь другой, ничего не записано.',
  },
  {
    error: CoreErrors.SERVICE_UNAVAILABLE,
    note: 'Не знаю, записалось ли. Подожди полминуты и открой «Мои задачи» снова.',
  },
];

const ACCEPT = {
  label: 'Принять',
  effect: 'стадия принята, отменить нельзя',
  uc: AcceptStageUcDef,
  confirm: {
    label: 'Принять стадию?',
    description: 'Отменить приёмку нельзя: доделка будет новой стадией.',
  },
  done: 'Готово, стадия «{name}» принята.',
} as const;

/** Карточка «Принять стадию» в «Моих задачах». */
export const AcceptStagePlugDef = PlugDef.define({
  name: 'acceptStageTask',
  label: 'Принять стадию',
  description: 'Сданная стадия ждёт решения того, кто её принимает.',
  socket: TaskKindSocketDef,
  key: StageTaskKind.accept,
  reads: [GetProjectUcDef, GetProjectRightsUcDef],
  data: v.object({
    projectId: F.uuid('проекта'),
    project: v.pipe(v.string(), v.description('Имя проекта')),
    ordered: v.pipe(
      v.boolean(),
      v.description(
        'Спрашивать ли, кто проверил: есть заказчик и не назван принимающий',
      ),
    ),
    stage: StageNumber,
    name: v.pipe(v.string(), v.description('Имя стадии')),
    result: v.pipe(v.string(), v.description('Что обещали')),
    check: v.pipe(v.string(), v.description('Как проверить, что готово')),
    ready: v.pipe(v.string(), v.description('Что готово')),
    where: v.pipe(v.string(), v.description('Где посмотреть готовое')),
  }),
  texts: {
    title: 'Прими стадию «{name}»',
    lines: [
      'Обещали: {result}',
      'Как проверить: {check}',
      'Готово: {ready}',
      'Где посмотреть: {where}',
    ],
    facts: ['Проект: {project}'],
    notice: 'прими стадию «{name}», проект «{project}»',
  },
  variants: {
    accept: {
      ...ACCEPT,
      description:
        'Кто проверил, не спрашиваем: заказчика нет или назван принимающий.',
      fields: ACCEPT_FIELDS,
      catches: LATE,
    },
    acceptOrdered: {
      ...ACCEPT,
      description: 'Проект на заказ: ещё и кто проверил.',
      fields: ACCEPT_ORDERED_FIELDS,
      catches: [
        ...LATE,
        {
          error: ProjectErrors.CUSTOMER_ABSENT,
          note: 'Заказчика у проекта больше нет. Прими стадию от себя.',
        },
        {
          error: ProjectErrors.ACCEPTOR_DECIDES,
          note: 'У проекта назвали принимающего, решать теперь ему.',
        },
      ],
    },
    giveBack: {
      label: 'Вернуть',
      description: 'Не готово: стадия снова в работе.',
      effect: 'стадия снова в работе',
      uc: ReturnStageUcDef,
      fields: GIVE_BACK_FIELDS,
      done: 'Готово, стадия «{name}» снова в работе.',
      catches: LATE,
    },
    project: {
      label: 'К проекту',
      description: 'Карточка проекта, где эта стадия.',
      effect: 'посмотреть проект целиком',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
  },
});
