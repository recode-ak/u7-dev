import {
  EditProjectUcDef,
  GetProjectRightsUcDef,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
  StopProjectUcDef,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, F } from 'dmg-core';
import { type AnyScreenDef, fieldSkip, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { DUE_DAY, PROJECT_FIELDS } from '../shared/project-fields';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectMoreScreenDef } from '../shared/project-more.screen';
import { ProjectsPlace } from '../shared/projects-place';

/**
 * Изменённое видно за «Ещё о проекте». Пока человек писал, проект могли закрыть —
 * это сказано на его карточке — или передать другой компании: тогда к списку.
 */
const CHANGED = (): readonly AnyScreenDef[] => [
  ProjectMoreScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
];

const REASON = {
  name: 'reason',
  meaning: {
    label: 'Причина',
    hint: 'Почему меняем? Хватит одной фразы, её тоже увидят все. Можно и без неё, но дописать потом не выйдет.',
  },
  show: [fieldSkip('Без причины')],
} as const;

/** Срок уже обещали: перенести или снять его можно только с причиной. */
const DUE_REASON = {
  name: 'reason',
  schema: StopProjectUcDef.input.entries.reason,
  meaning: {
    label: 'Причина',
    hint: 'Почему меняем срок? Хватит одной фразы, её тоже увидят все.',
  },
} as const;

/** Поле одно, и уходит оно без «Итога»: об этом — до ввода. */
const FIRST_DAY = {
  ...DUE_DAY,
  meaning: {
    ...DUE_DAY.meaning,
    hint: 'К какому дню обещаем? Запишу сразу, и срок увидят все. Перенести потом можно, но с причиной.',
  },
} as const;

/** Срок обещали и сняли: open-polis помнит это и просит причину. */
const AGAIN_REASON = {
  ...DUE_REASON,
  meaning: {
    label: 'Причина',
    hint: 'Срок раньше снимали. Почему называем его снова? Хватит одной фразы, её тоже увидят все.',
  },
} as const;

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** «Изменить»: одно поле за раз; причина обязательна у названного срока. */
export const EditProjectScreenDef = ScreenDef.define({
  name: 'editProject',
  label: 'Что меняем?',
  description: 'Координатор или тот, кто ведёт проект, меняет в нём одно поле.',
  params: v.strictObject({ ...ProjectsPlace, projectId: F.uuid('проекта') }),
  reads: [GetProjectUcDef, GetProjectRightsUcDef],
  data: v.object({
    canEdit: v.pipe(
      v.optional(v.boolean()),
      v.description('Может ли человек менять этот проект; нет — не узнали'),
    ),
    project: v.pipe(
      v.optional(
        v.object({
          open: v.pipe(v.boolean(), v.description('Идёт ли проект')),
          name: v.pipe(v.string(), v.description('Имя проекта')),
          result: v.pipe(v.string(), v.description('Что получится')),
          customer: v.pipe(
            v.optional(v.string()),
            v.description('Для кого; нет — проект компании для себя'),
          ),
          due: v.pipe(
            v.optional(v.string()),
            v.description('Срок ГГГГ-ММ-ДД; нет — не называли'),
          ),
          promised: v.pipe(
            v.boolean(),
            v.description('Называли ли срок раньше, даже если его сняли'),
          ),
          dueWords: v.pipe(
            v.optional(v.string()),
            v.description('Срок, день словами; нет — не называли'),
          ),
        }),
      ),
      v.description('Проект сейчас; нет — не прочитать'),
    ),
  }),
  actions: {
    name: {
      label: 'Имя',
      description: 'Новое имя; прежнее останется занятым.',
      uc: EditProjectUcDef,
      fields: [PROJECT_FIELDS.name, REASON],
      to: CHANGED,
    },
    result: {
      label: 'Результат',
      description: 'Что получится в итоге.',
      uc: EditProjectUcDef,
      fields: [PROJECT_FIELDS.result, REASON],
      to: CHANGED,
    },
    customer: {
      label: 'Заказчик',
      description: 'Другой заказчик или проект для себя.',
      uc: EditProjectUcDef,
      fields: [PROJECT_FIELDS.customer, REASON],
      to: CHANGED,
    },
    firstDue: {
      label: 'Срок',
      description: 'Назвать срок впервые.',
      uc: EditProjectUcDef,
      fields: [FIRST_DAY],
      to: CHANGED,
    },
    dueAgain: {
      label: 'Срок',
      description: 'Назвать срок снова, когда его сняли.',
      uc: EditProjectUcDef,
      fields: [DUE_DAY, AGAIN_REASON],
      to: CHANGED,
    },
    due: {
      label: 'Срок',
      description: 'Перенести или снять.',
      uc: EditProjectUcDef,
      fields: [PROJECT_FIELDS.due, DUE_REASON],
      to: CHANGED,
    },
    toProject: {
      label: 'К проекту',
      description: 'Ничего не менять и вернуться на карточку проекта.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
  },
  // Занятое имя и нехватка причины возвращают к полю (у срока впервые поля причины нет — к «Ещё о проекте»), проекта у нас нет — к списку, проект закрыт — к его карточке, остальное — к «Ещё о проекте».
  catches: [
    { error: ProjectErrors.NAME_TAKEN, field: 'name' },
    { error: ProjectErrors.REASON_REQUIRED, field: 'reason' },
    ProjectErrors.NOT_FOUND,
    ProjectErrors.CLOSED,
    ProjectErrors.NOTHING_CHANGED,
    CoreErrors.SERVICE_UNAVAILABLE,
  ],
  notes: {
    changed: {
      label: 'Готово, изменил.',
      description: 'Правка записана.',
    },
    same: {
      label: 'Так уже и записано.',
      description: 'Новое не отличается от нынешнего.',
    },
    dueNamed: {
      label:
        'Пока ты писал, срок поменял кто-то другой. Твой не записан: нажми «Изменить» и назови его с причиной.',
      description:
        'Срок назвали, а может, и сняли, пока человек называл его впервые.',
    },
    closed: {
      label: 'Проект уже закрыт, изменить его нельзя.',
      description: 'Проект закрыли, пока человек писал.',
    },
    projectGone: {
      label: 'Проект теперь не у нашей компании, ничего не записано.',
      description: 'Проект передали, пока человек писал.',
    },
    changeUnknown: {
      label: 'Не знаю, записалось ли. Подожди полминуты и открой проект снова.',
      description: 'open-polis не ответил: записана ли правка, неизвестно.',
    },
  },
  examples: {
    ordered: {
      label: 'Заказ со сроком',
      description: 'Менять можно всё.',
      params: { projectId: ID },
      data: {
        canEdit: true,
        project: {
          open: true,
          promised: true,
          name: 'Сайт пекарни',
          result: 'Заказы приходят с сайта, а не по телефону.',
          customer: 'Пекарня',
          due: '2027-06-01',
          dueWords: '1 июня 2027',
        },
      },
    },
    own: {
      label: 'Свой проект без срока',
      description: 'Заказчика и срока нет — их можно назвать.',
      params: { projectId: ID },
      data: {
        canEdit: true,
        project: {
          open: true,
          promised: false,
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
        },
      },
    },
    lifted: {
      label: 'Срок сняли',
      description: 'Срок можно назвать снова, но с причиной.',
      params: { projectId: ID },
      data: {
        canEdit: true,
        project: {
          open: true,
          promised: true,
          name: 'Сайт пекарни',
          result: 'Заказы приходят с сайта, а не по телефону.',
          customer: 'Пекарня',
        },
      },
    },
    closed: {
      label: 'Проект закрыли',
      description: 'Пришёл по старой кнопке.',
      params: { projectId: ID },
      data: {
        canEdit: false,
        project: {
          open: false,
          promised: false,
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
        },
      },
    },
    stranger: {
      label: 'Менять нельзя',
      description: 'Не координатор и не ведёт этот проект.',
      params: { projectId: ID },
      data: {
        canEdit: false,
        project: {
          open: true,
          promised: false,
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
        },
      },
    },
    silent: {
      label: 'Проект не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: {},
    },
  },
});
