import { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { OrderContactScreenDef } from '../../reception/shared/order-contact.screen';
import { ProjectFacts } from '../shared/project-facts';
import { ProjectCardScreenDef } from './project-card.screen';

/** «Проекты»: чем компания занята. */
export const ProjectListScreenDef = ScreenDef.define({
  name: 'projectList',
  label: 'Проекты',
  description: 'Проекты компании: открытые сверху, законченные ниже.',
  reads: [ListProjectsUcDef],
  data: v.object({
    readable: v.pipe(
      v.boolean(),
      v.description('Ответил ли open-polis; нет — проекты сейчас не прочитать'),
    ),
    projects: v.pipe(
      v.array(v.object({ projectId: F.uuid('проекта'), ...ProjectFacts })),
      v.description('Проекты компании; пусто — ещё не заводили'),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть проект',
      description: 'Страница проекта из строки списка.',
      input: v.object({ projectId: F.uuid('проекта') }),
      row: { list: 'projects', key: 'projectId', label: 'name' },
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    talkOrder: {
      label: 'Обсудить заказ',
      description: 'Контакты того, кто отвечает за заказы.',
      to: (): readonly AnyScreenDef[] => [OrderContactScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Проекты есть',
      description: 'Один идёт, один выполнен, один остановлен.',
      params: {},
      data: {
        readable: true,
        projects: [
          {
            projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
            name: 'Сайт пекарни',
            customer: 'Пекарня',
            state: 'open',
            due: '1 июня',
            accepted: 1,
            submitted: 1,
            total: 3,
          },
          {
            projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
            name: 'Бот компании',
            state: 'completed',
            accepted: 2,
            submitted: 0,
            total: 2,
          },
          {
            projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03',
            name: 'Очередь в поликлинику',
            state: 'stopped',
            accepted: 0,
            submitted: 0,
            total: 0,
          },
        ],
      },
    },
    noProjects: {
      label: 'Проектов нет',
      description: 'Компания только начинает.',
      params: {},
      data: { readable: true, projects: [] },
    },
    projectsSilent: {
      label: 'Проекты не прочитать',
      description: 'open-polis молчит или прежней версии.',
      params: {},
      data: { readable: false, projects: [] },
    },
  },
});
