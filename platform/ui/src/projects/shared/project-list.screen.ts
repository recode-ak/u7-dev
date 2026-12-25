import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HaveTaskScreenDef } from '../../reception/shared/have-task.screen';
import { NewProjectScreenDef } from '../run-projects/new-project.screen';
import { CanStart } from './can-start';
import { IsMember } from './is-member';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectsPlace } from './projects-place';

/** «Проекты»: быстро найти нужный; подробности — на странице проекта. */
export const ProjectListScreenDef = ScreenDef.define({
  name: 'projectList',
  label: 'Проекты',
  description: 'Все проекты компании, и закрытые тоже.',
  params: v.strictObject(ProjectsPlace),
  reads: [ListProjectsUcDef, GetProjectRightsUcDef],
  data: v.object({
    canStart: CanStart,
    isMember: IsMember,
    readable: v.pipe(
      v.boolean(),
      v.description('Ответил ли open-polis; нет — проекты сейчас не прочитать'),
    ),
    projects: v.pipe(
      v.array(
        v.object({
          projectId: F.uuid('проекта'),
          name: v.pipe(v.string(), v.description('Имя проекта')),
        }),
      ),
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
    start: {
      label: 'Завести проект',
      description: 'Новый проект компании; кнопку видит координатор.',
      to: (): readonly AnyScreenDef[] => [NewProjectScreenDef],
    },
    wantOrder: {
      label: 'Хочу заказать',
      description:
        'С чем приходят и с кем говорить; сотрудник кнопку не видит.',
      to: (): readonly AnyScreenDef[] => [HaveTaskScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Проекты есть',
      description: 'Только имена: по ним и ищут.',
      params: {},
      data: {
        readable: true,
        canStart: false,
        isMember: false,
        projects: [
          {
            projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
            name: 'Сайт пекарни',
          },
          {
            projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
            name: 'Бот компании',
          },
          {
            projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03',
            name: 'Очередь в поликлинику',
          },
        ],
      },
    },
    noProjects: {
      label: 'Проектов нет',
      description: 'Компания только начинает.',
      params: {},
      data: { readable: true, canStart: false, isMember: false, projects: [] },
    },
    seenByMember: {
      label: 'Проекты есть, смотрит сотрудник',
      description: 'Заказать ему не предлагают.',
      params: {},
      data: {
        readable: true,
        canStart: false,
        isMember: true,
        projects: [
          {
            projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
            name: 'Сайт пекарни',
          },
        ],
      },
    },
    projectsSilent: {
      label: 'Проекты не прочитать',
      description: 'open-polis молчит или прежней версии.',
      params: {},
      data: { readable: false, canStart: false, isMember: false, projects: [] },
    },
  },
});
