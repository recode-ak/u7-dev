import {
  AcceptStageUcDef,
  GetProjectRightsUcDef,
  ReturnStageUcDef,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectListScreenDef } from './project-list.screen';
import { StageListScreenDef } from './stage-list.screen';
import { StageOptionsScreenDef } from './stage-options.screen';
import { StageNumber, StagePlace } from './stage-place';

const CARD = (): readonly AnyScreenDef[] => [StageCardScreenDef];

/** Проект могли передать другой компании, пока человек писал: тогда — к списку. */
const DECIDED = (): readonly AnyScreenDef[] => [
  StageCardScreenDef,
  ProjectListScreenDef,
];

/** Обычные слова приёмки: чаще всего больше сказать нечего. */
export const USUAL_WORDS = 'Проверено, всё работает.';

const WORDS = {
  name: 'words',
  meaning: {
    label: 'Слова приёмки',
    hint: `Что скажешь о готовом? Слова увидят все, и они останутся в истории. Своих слов нет — жми дальше, запишем «${USUAL_WORDS}»`,
  },
} as const;

const FOREVER = {
  label: 'Принять стадию?',
  description: 'Отменить приёмку нельзя: доделка будет новой стадией.',
} as const;

const said = (what: string) =>
  v.pipe(v.optional(v.string()), v.description(what));

const Stage = v.object({
  stage: StageNumber,
  name: v.pipe(v.string(), v.description('Имя стадии')),
  state: v.pipe(
    v.picklist(['next', 'started', 'submitted', 'accepted']),
    v.description('Впереди, идёт, сдана и ждёт приёмки, принята'),
  ),
  result: v.pipe(v.string(), v.description('Что обещали')),
  check: v.pipe(v.string(), v.description('Как проверить, что готово')),
  due: said('Срок, день словами; нет — не называли'),
  ready: said('Что готово; нет — не сдавали'),
  where: said('Где посмотреть готовое; нет — не сдавали'),
  remark: said('Что просили доделать в последний раз; нет — не возвращали'),
  words: said('Слова приёмки; нет — не приняли'),
  acceptedFor: said('С чьих слов приняли; нет — проверили сами'),
});

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const SUBMITTED = {
  stage: 2,
  name: 'Оплата',
  state: 'submitted',
  result: 'Заказ оплачивают сразу.',
  check: 'Оплатить заказ картой.',
  due: '1 марта',
  ready: 'Платят картой.',
  where: 'На сайте, в корзине.',
} as const;
const SEEN = { open: true, canAccept: false, ordered: true, total: 3 } as const;

/**
 * Стадия: что обещали, что готово и решение о ней. Без `stage` — первая по
 * порядку: раздел открывается сразу карточкой, а список — кнопкой.
 */
export const StageCardScreenDef = ScreenDef.define({
  name: 'stageCard',
  label: 'Стадия',
  description:
    'Что обещали, что готово и где посмотреть; координатор принимает или возвращает.',
  params: v.strictObject(StagePlace),
  reads: [GetProjectUcDef, GetProjectRightsUcDef],
  data: v.object({
    open: v.pipe(v.boolean(), v.description('Идёт ли проект')),
    canAccept: v.pipe(
      v.boolean(),
      v.description('Может ли человек решать о стадиях этого проекта'),
    ),
    ordered: v.pipe(v.boolean(), v.description('Есть ли у проекта заказчик')),
    total: v.pipe(
      v.optional(v.number()),
      v.description('Сколько стадий в плане; нет — проект не прочитать'),
    ),
    stage: v.pipe(
      v.optional(Stage),
      v.description('Стадия; нет — показывать нечего'),
    ),
    previous: v.pipe(
      v.optional(StageNumber),
      v.description('Стадия перед этой; нет — эта первая'),
    ),
    next: v.pipe(
      v.optional(StageNumber),
      v.description('Стадия после этой; нет — эта последняя'),
    ),
    waiting: v.pipe(
      v.optional(StageNumber),
      v.description('Другая стадия, которая ждёт приёмки; нет — таких нет'),
    ),
  }),
  actions: {
    accept: {
      label: 'Принять',
      description: 'Проверили сами: у проекта нет заказчика.',
      uc: AcceptStageUcDef,
      fields: [WORDS],
      confirm: FOREVER,
      to: DECIDED,
    },
    acceptOrdered: {
      label: 'Принять',
      description: 'Проект на заказ: ещё и кто проверил.',
      uc: AcceptStageUcDef,
      fields: [
        {
          name: 'basis',
          meaning: { label: 'Проверка', hint: 'Кто проверил?' },
        },
        WORDS,
      ],
      confirm: FOREVER,
      to: DECIDED,
    },
    giveBack: {
      label: 'Вернуть',
      description: 'Не готово: стадия снова в работе.',
      uc: ReturnStageUcDef,
      fields: [
        {
          name: 'words',
          meaning: {
            label: 'Что доделать',
            hint: 'Чего не хватает? Слова увидят все, и они останутся в истории.',
          },
        },
      ],
      to: DECIDED,
    },
    previous: {
      label: '« Пред.',
      description: 'Предыдущая стадия.',
      to: CARD,
    },
    next: { label: 'След. »', description: 'Следующая стадия.', to: CARD },
    list: {
      label: 'Все стадии',
      description: 'Список, и принятые тоже.',
      to: (): readonly AnyScreenDef[] => [StageListScreenDef],
    },
    options: {
      label: 'Опции',
      description: 'Порядок и показ принятых.',
      to: (): readonly AnyScreenDef[] => [StageOptionsScreenDef],
    },
  },
  catches: [
    ProjectErrors.NOT_FOUND,
    ProjectErrors.CLOSED,
    ProjectErrors.STAGE_NOT_FOUND,
    ProjectErrors.STAGE_WRONG_STATE,
    ProjectErrors.CUSTOMER_ABSENT,
    CoreErrors.SERVICE_UNAVAILABLE,
  ],
  notes: {
    accepted: {
      label: 'Готово, стадия «{name}» принята.',
      description: 'Приёмка записана.',
      data: v.object({
        name: v.pipe(v.string(), v.description('Имя стадии')),
      }),
    },
    returned: {
      label: 'Готово, стадия «{name}» снова в работе.',
      description: 'Возврат записан.',
      data: v.object({
        name: v.pipe(v.string(), v.description('Имя стадии')),
      }),
    },
    projectClosed: {
      label: 'Проект уже закрыт, решать о стадии поздно.',
      description: 'Проект закрыли, пока человек писал.',
    },
    projectGone: {
      label: 'Проект теперь не у нашей компании, ничего не записано.',
      description: 'Проект передали, пока человек писал.',
    },
    decided: {
      label: 'Стадия уже не ждёт приёмки.',
      description: 'О стадии решили, или её убрали, пока человек писал.',
    },
    noCustomer: {
      label: 'Заказчика у проекта больше нет. Прими стадию от себя.',
      description: 'Заказчика сняли, пока человек писал.',
    },
    decisionUnknown: {
      label: 'Не знаю, записалось ли. Подожди полминуты и открой стадию снова.',
      description: 'open-polis не ответил: записано ли решение, неизвестно.',
    },
  },
  examples: {
    toDecide: {
      label: 'Ждёт приёмки, смотрит координатор',
      description: 'Можно принять или вернуть.',
      params: { projectId: ID },
      data: { ...SEEN, canAccept: true, stage: SUBMITTED, next: 3 },
    },
    own: {
      label: 'Ждёт приёмки, проект для себя',
      description: 'Кто проверил, не спрашивают.',
      params: { projectId: ID },
      data: { ...SEEN, ordered: false, canAccept: true, stage: SUBMITTED },
    },
    seen: {
      label: 'Ждёт приёмки, смотрит посторонний',
      description: 'Решать ему не предлагают.',
      params: { projectId: ID },
      data: { ...SEEN, stage: SUBMITTED, next: 3 },
    },
    returned: {
      label: 'Вернули доделать',
      description: 'Замечание на виду, прежняя сдача уже не в счёт.',
      params: { projectId: ID, stage: 2 },
      data: {
        ...SEEN,
        canAccept: true,
        stage: {
          stage: 2,
          name: 'Оплата',
          state: 'started',
          result: SUBMITTED.result,
          check: SUBMITTED.check,
          remark: 'Чек не приходит.',
        },
        previous: 4,
        next: 3,
      },
    },
    accepted: {
      label: 'Принята',
      description: 'Со слов заказчика.',
      params: { projectId: ID, stage: 2, accepted: true },
      data: {
        ...SEEN,
        canAccept: true,
        stage: {
          ...SUBMITTED,
          state: 'accepted',
          words: 'Оплатили булку картой.',
          acceptedFor: 'Пекарня',
        },
        previous: 3,
      },
    },
    unfinished: {
      label: 'Проект закрыт, стадия не закончена',
      description: 'Приёмки уже не ждут.',
      params: { projectId: ID, stage: 2 },
      data: { ...SEEN, open: false, stage: SUBMITTED },
    },
    allAccepted: {
      label: 'Всё принято',
      description: 'Принятые скрыты, листать нечего.',
      params: { projectId: ID },
      data: { ...SEEN },
    },
    none: {
      label: 'Стадий нет',
      description: 'План пуст.',
      params: { projectId: ID },
      data: { ...SEEN, total: 0 },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: { open: false, canAccept: false, ordered: false },
    },
  },
});
