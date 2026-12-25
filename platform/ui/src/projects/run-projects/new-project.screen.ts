import {
  GetProjectRightsUcDef,
  StartProjectUcDef,
} from '@u7-dev/domain/company/contract';
import { ProjectErrors } from '@u7-dev/domain/projects/contract';
import { CoreErrors } from 'dmg-core';
import { type AnyScreenDef, fieldShow, fieldSkip, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { CanStart } from '../shared/can-start';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';

/** «Новый проект»: имя, результат, заказчик и срок мастером. */
export const NewProjectScreenDef = ScreenDef.define({
  name: 'newProject',
  label: 'Новый проект',
  description: 'Координатор заводит проект и сам его ведёт.',
  reads: [GetProjectRightsUcDef],
  data: v.object({ canStart: CanStart }),
  actions: {
    start: {
      label: 'Начать',
      description: 'Имя, результат, заказчик и срок по шагам.',
      uc: StartProjectUcDef,
      fields: [
        {
          name: 'name',
          meaning: {
            label: 'Имя',
            hint: 'Коротко, как будем звать проект между собой. Проект увидят все, кто откроет бота.',
          },
        },
        {
          name: 'result',
          meaning: {
            label: 'Результат',
            hint: 'Что получится, когда всё будет готово? Например: заказы приходят с сайта, а не по телефону.',
          },
        },
        {
          name: 'customer',
          meaning: {
            label: 'Заказчик',
            hint: 'Для кого делаем? Имя увидят все, и оно останется в истории. Сомневаешься — напиши без имени: «частная клиника».',
          },
          show: [fieldSkip('Делаем для себя')],
        },
        {
          name: 'due',
          meaning: {
            label: 'Срок',
            hint: 'К какому дню обещаем?',
            example: '01.06.2027',
          },
          show: [fieldSkip('Без срока'), fieldShow({ example: true })],
        },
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
        'Не знаю, записалось ли. Подожди полминуты и открой «Проекты» снова: если проекта нет, заведи ещё раз.',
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
      description: 'Пришёл по старой кнопке, или open-polis молчит.',
      params: {},
      data: { canStart: false },
    },
  },
});
