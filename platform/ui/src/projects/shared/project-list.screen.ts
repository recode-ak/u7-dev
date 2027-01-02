import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HaveTaskScreenDef } from '../../reception/shared/have-task.screen';
import { NewProjectScreenDef } from '../run-projects/new-project.screen';
import { CanStart } from './can-start';
import { pageNumber } from './goal-place';
import { IsMember } from './is-member';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectOptionsScreenDef } from './project-options.screen';
import { ProjectsPlace } from './projects-place';

const LIST = (): readonly AnyScreenDef[] => [ProjectListScreenDef];

const PROJECTS = [
  {
    projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
    number: 1,
    name: 'Сайт пекарни',
    line: '1. Сайт пекарни',
    words: 'ждут приёмки: 1, в работе: 3, впереди: 2',
  },
  {
    projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
    number: 2,
    name: 'Бот компании',
    line: '2. Бот компании',
    words: 'в работе: 3',
  },
  {
    projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03',
    number: 3,
    name: 'Очередь в поликлинику',
    line: '3. Очередь в поликлинику',
  },
] as const;
const SEEN = {
  readable: true,
  company: 'Мастерская',
  canStart: false,
  isMember: false,
} as const;

/** «Дела»: чем занята компания и где чего ждут; подробности — на странице проекта. */
export const ProjectListScreenDef = ScreenDef.define({
  name: 'projectList',
  label: 'Дела',
  description:
    'Проекты компании со счётом целей; закрытые — когда их включили или открытых нет.',
  params: v.strictObject({ ...ProjectsPlace, page: pageNumber('проектов') }),
  reads: [ListProjectsUcDef, GetProjectRightsUcDef, GetPolisUcDef],
  data: v.object({
    canStart: CanStart,
    isMember: IsMember,
    readable: v.pipe(
      v.boolean(),
      v.description('Ответил ли open-polis; нет — проекты сейчас не прочитать'),
    ),
    company: v.pipe(
      v.optional(v.string()),
      v.description('Чьи дела; нет — имени компании не прочитать'),
    ),
    projects: v.pipe(
      v.array(
        v.object({
          projectId: F.uuid('проекта'),
          number: v.pipe(v.number(), v.description('Который в списке')),
          name: v.pipe(v.string(), v.description('Имя проекта')),
          line: v.pipe(v.string(), v.description('Номер и имя для кнопки')),
          words: v.pipe(
            v.optional(v.string()),
            v.description(
              'Сколько целей чего ждёт или чем проект кончился; нет — открытых целей нет',
            ),
          ),
        }),
      ),
      v.description('Страница проектов по порядку; пусто — ещё не заводили'),
    ),
    page: v.pipe(
      v.optional(v.number()),
      v.description('Какая это страница, с единицы; нет — она одна'),
    ),
    more: v.pipe(
      v.optional(v.literal(true)),
      v.description('Есть и следующая страница'),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть проект',
      description: 'Страница проекта из строки списка.',
      input: v.object({ projectId: F.uuid('проекта') }),
      row: { list: 'projects', key: 'projectId', label: 'line' },
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница проектов.',
      to: LIST,
    },
    more: {
      label: 'Ещё проектов',
      description: 'Следующая страница проектов.',
      to: LIST,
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
    options: {
      label: 'Опции',
      description: 'Порядок проектов и показ закрытых.',
      to: (): readonly AnyScreenDef[] => [ProjectOptionsScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Проекты есть',
      description: 'Сверху тот, где есть что принять; у последнего целей нет.',
      params: {},
      data: { ...SEEN, projects: [...PROJECTS] },
    },
    withClosed: {
      label: 'С закрытыми',
      description: 'Включили в «Опциях»: вместо счёта — чем кончилось.',
      params: { closed: true },
      data: {
        ...SEEN,
        isMember: true,
        projects: [
          PROJECTS[0],
          {
            projectId: '4b7c9d10-5e2f-4a36-8d1b-9f0e3c6a7b21',
            number: 2,
            name: 'Меню кофейни',
            line: '2. Меню кофейни',
            words: 'выполнен',
          },
          {
            projectId: '5c8d0e21-6f30-4b47-9e2c-0a1f4d7b8c32',
            number: 3,
            name: 'Афиша клуба',
            line: '3. Афиша клуба',
            words: 'остановлен',
          },
        ],
      },
    },
    nextPage: {
      label: 'Вторая страница',
      description: 'Проектов больше, чем помещается; смотрит координатор.',
      params: { page: 2 },
      data: {
        ...SEEN,
        canStart: true,
        isMember: true,
        projects: [
          { ...PROJECTS[2], number: 9, line: '9. Очередь в поликлинику' },
        ],
        page: 2,
        more: true,
      },
    },
    noProjects: {
      label: 'Проектов нет',
      description: 'Компания только начинает.',
      params: {},
      data: { ...SEEN, projects: [] },
    },
    seenByMember: {
      label: 'Проекты есть, смотрит сотрудник',
      description: 'Заказать ему не предлагают.',
      params: {},
      data: { ...SEEN, isMember: true, projects: [PROJECTS[0]] },
    },
    projectsSilent: {
      label: 'Проекты не прочитать',
      description: 'open-polis молчит или прежней версии.',
      params: {},
      data: { readable: false, canStart: false, isMember: false, projects: [] },
    },
  },
});
