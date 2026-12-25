import {
  EditProjectUcDef,
  GetProjectRightsUcDef,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { PROJECT_FIELDS } from '../shared/project-fields';

const CARD = (): readonly AnyScreenDef[] => [ProjectCardScreenDef];

const REASON = {
  name: 'reason',
  meaning: {
    label: 'Причина',
    hint: 'Почему меняем? Хватит одной фразы, её тоже увидят все.',
  },
} as const;

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** «Изменить»: одно поле за раз, с причиной. */
export const EditProjectScreenDef = ScreenDef.define({
  name: 'editProject',
  label: 'Что меняем?',
  description: 'Координатор или тот, кто ведёт проект, меняет в нём одно поле.',
  params: v.strictObject({ projectId: F.uuid('проекта') }),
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
      to: CARD,
    },
    result: {
      label: 'Результат',
      description: 'Что получится в итоге.',
      uc: EditProjectUcDef,
      fields: [PROJECT_FIELDS.result, REASON],
      to: CARD,
    },
    customer: {
      label: 'Заказчик',
      description: 'Другой заказчик или проект для себя.',
      uc: EditProjectUcDef,
      fields: [PROJECT_FIELDS.customer, REASON],
      to: CARD,
    },
    due: {
      label: 'Срок',
      description: 'Назвать, перенести или снять срок.',
      uc: EditProjectUcDef,
      fields: [PROJECT_FIELDS.due, REASON],
      to: CARD,
    },
  },
  // Занятое имя возвращает к полю, остальное — к странице проекта.
  catches: [
    { error: ProjectErrors.NAME_TAKEN, field: 'name' },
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
    closed: {
      label: 'Проект уже закрыт, изменить его нельзя.',
      description: 'Проект закрыли, пока человек писал.',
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
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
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
