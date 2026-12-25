import {
  GetProjectRightsUcDef,
  StartProjectUcDef,
} from '@u7-dev/domain/company/contract';
import { ProjectErrors } from '@u7-dev/domain/projects/contract';
import { CoreErrors } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { CanStart } from '../shared/can-start';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { PROJECT_FIELDS } from '../shared/project-fields';
import { ProjectListScreenDef } from '../shared/project-list.screen';

/** «Новый проект»: имя, результат, заказчик и срок мастером. */
export const NewProjectScreenDef = ScreenDef.define({
  name: 'newProject',
  label: 'Новый проект',
  description: 'Координатор заводит проект и сам его ведёт.',
  reads: [GetProjectRightsUcDef],
  data: v.object({
    canStart: v.pipe(
      v.optional(CanStart),
      v.description('Может ли человек заводить; нет — не узнали'),
    ),
  }),
  actions: {
    start: {
      label: 'Начать',
      description: 'Имя, результат, заказчик и срок по шагам.',
      uc: StartProjectUcDef,
      fields: [
        PROJECT_FIELDS.name,
        PROJECT_FIELDS.result,
        PROJECT_FIELDS.customer,
        PROJECT_FIELDS.due,
      ],
      to: (): readonly AnyScreenDef[] => [
        ProjectCardScreenDef,
        ProjectListScreenDef,
      ],
    },
  },
  primary: 'start',
  // Занятое имя возвращает к полю; неизвестный исход — к списку проектов.
  catches: [
    { error: ProjectErrors.NAME_TAKEN, field: 'name' },
    CoreErrors.SERVICE_UNAVAILABLE,
  ],
  notes: {
    started: {
      label: 'Готово, проект уже видят все. Ведёшь его ты.',
      description: 'Проект записан.',
    },
    startUnknown: {
      label:
        'Не знаю, записалось ли. Подожди полминуты и открой «Все проекты»: если нового там нет, заведи ещё раз.',
      description: 'open-polis не ответил: записан ли проект, неизвестно.',
    },
  },
  examples: {
    coordinator: {
      label: 'Координатор',
      description: 'Можно начинать.',
      params: {},
      data: { canStart: true },
    },
    stranger: {
      label: 'Не координатор',
      description: 'Пришёл по старой кнопке.',
      params: {},
      data: { canStart: false },
    },
    silent: {
      label: 'Право не узнать',
      description: 'open-polis молчит: ни да, ни нет.',
      params: {},
      data: {},
    },
  },
});
