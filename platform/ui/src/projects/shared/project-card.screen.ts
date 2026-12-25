import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HaveTaskScreenDef } from '../../reception/shared/have-task.screen';
import { EditProjectScreenDef } from '../run-projects/edit-project.screen';
import { NewProjectScreenDef } from '../run-projects/new-project.screen';
import { ProjectHistoryScreenDef } from '../see-projects/project-history.screen';
import { ProjectWorkScreenDef } from '../see-projects/project-work.screen';
import { CanStart } from './can-start';
import { IsMember } from './is-member';
import { ProjectFacts } from './project-facts';
import { ProjectListScreenDef } from './project-list.screen';

const Part = v.object({
  name: v.pipe(v.string(), v.description('Имя части')),
  state: v.pipe(
    v.picklist(['next', 'started', 'submitted', 'accepted']),
    v.description('Впереди, идёт, сдана и ждёт приёмки, принята'),
  ),
  due: v.pipe(
    v.optional(v.string()),
    v.description('Срок части, день словами; нет — не называли'),
  ),
});

const PROJECT = {
  name: 'Сайт пекарни',
  result: 'Заказы приходят с сайта, а не по телефону.',
  customer: 'Пекарня',
  manager: 'Нурлан',
  managerLeft: false,
  state: 'open',
  due: '1 июня',
  dueMoves: 0,
  accepted: 1,
  submitted: 0,
  total: 3,
  parts: [
    { name: 'Форма заказа', state: 'accepted' },
    { name: 'Оплата', state: 'started', due: '1 марта' },
    { name: 'Доставка', state: 'next' },
  ],
} as const;

/**
 * Проект: что получится, для кого, кто ведёт и что уже принято. Без `projectId` —
 * первый: раздел открывается сразу проектом, а список — кнопкой.
 */
export const ProjectCardScreenDef = ScreenDef.define({
  name: 'projectCard',
  label: 'Проект',
  description: 'Результат, заказчик, кто ведёт, срок и части проекта.',
  params: v.strictObject({ projectId: v.optional(F.uuid('проекта')) }),
  reads: [GetProjectUcDef, ListProjectsUcDef, GetProjectRightsUcDef],
  data: v.object({
    canStart: CanStart,
    isMember: IsMember,
    canEdit: v.pipe(
      v.boolean(),
      v.description('Может ли человек менять этот проект'),
    ),
    empty: v.pipe(v.boolean(), v.description('Проектов ещё не заводили')),
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Какой проект открыт; нет — никакой'),
    ),
    previous: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Проект перед этим; нет — этот первый'),
    ),
    next: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Проект после этого; нет — этот последний'),
    ),
    project: v.pipe(
      v.optional(
        v.object({
          ...ProjectFacts,
          result: v.pipe(v.string(), v.description('Что получится')),
          manager: v.pipe(
            v.optional(v.string()),
            v.description('Кто ведёт; нет — имени не прочитать'),
          ),
          managerLeft: v.pipe(
            v.boolean(),
            v.description('Ведущий вышел из компании'),
          ),
          dueMoves: v.pipe(
            v.number(),
            v.description('Сколько раз переносили срок проекта'),
          ),
          closed: v.pipe(
            v.optional(v.string()),
            v.description('Когда закрыли, день словами; нет — открыт'),
          ),
          reason: v.pipe(
            v.optional(v.string()),
            v.description('Почему остановили; нет — не останавливали'),
          ),
          parts: v.pipe(
            v.array(Part),
            v.description('Части по порядку; пусто — в плане частей нет'),
          ),
        }),
      ),
      v.description('Проект; нет — сейчас не прочитать'),
    ),
  }),
  actions: {
    work: {
      label: 'Работы по датам',
      description: 'Работа по проекту за неделю.',
      to: (): readonly AnyScreenDef[] => [ProjectWorkScreenDef],
    },
    history: {
      label: 'История изменений',
      description: 'Что меняли в проекте и почему.',
      to: (): readonly AnyScreenDef[] => [ProjectHistoryScreenDef],
    },
    edit: {
      label: 'Изменить',
      description:
        'Имя, результат, заказчик или срок; кнопку видит тот, кому можно.',
      to: (): readonly AnyScreenDef[] => [EditProjectScreenDef],
    },
    previous: {
      label: '« Пред.',
      description: 'Предыдущий проект.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    next: {
      label: 'След. »',
      description: 'Следующий проект.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    list: {
      label: 'Все проекты',
      description: 'Список; там же заводят новый и заказывают.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
    start: {
      label: 'Завести проект',
      description: 'Первый проект компании; кнопку видит координатор.',
      to: (): readonly AnyScreenDef[] => [NewProjectScreenDef],
    },
    wantOrder: {
      label: 'Хочу заказать',
      description:
        'С чем приходят и с кем говорить; сотрудник кнопку не видит; только пока проекта на странице нет.',
      to: (): readonly AnyScreenDef[] => [HaveTaskScreenDef],
    },
  },
  examples: {
    going: {
      label: 'Проект идёт',
      description: 'Часть принята, часть в работе.',
      params: { projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
        next: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        project: PROJECT,
      },
    },
    mine: {
      label: 'Проект идёт, смотрит координатор',
      description: 'Можно изменить этот и завести новый.',
      params: { projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b' },
      data: {
        empty: false,
        canStart: true,
        isMember: true,
        canEdit: true,
        projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
        next: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        project: PROJECT,
      },
    },
    moved: {
      label: 'Срок переносили, ведущий ушёл',
      description: 'Часть сдана и ждёт приёмки.',
      params: { projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
        project: {
          ...PROJECT,
          managerLeft: true,
          dueMoves: 2,
          accepted: 0,
          submitted: 1,
          total: 1,
          parts: [{ name: 'Форма заказа', state: 'submitted' }],
        },
      },
    },
    fresh: {
      label: 'Только завели',
      description: 'Проект для себя: ни частей, ни срока, имени не прочитать.',
      params: { projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        project: {
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
          managerLeft: false,
          state: 'open',
          dueMoves: 0,
          accepted: 0,
          submitted: 0,
          total: 0,
          parts: [],
        },
      },
    },
    completed: {
      label: 'Проект выполнен',
      description: 'Всё принято.',
      params: { projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        project: {
          ...PROJECT,
          state: 'completed',
          closed: '20 мая',
          accepted: 1,
          submitted: 0,
          total: 1,
          parts: [{ name: 'Форма заказа', state: 'accepted' }],
        },
      },
    },
    stopped: {
      label: 'Проект остановлен',
      description: 'Причина названа, две части не закончены.',
      params: { projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03',
        previous: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        project: {
          ...PROJECT,
          state: 'stopped',
          closed: '20 мая',
          reason: 'Заказчик передумал.',
          dueMoves: 1,
        },
      },
    },
    dueDropped: {
      label: 'Срок сняли',
      description: 'Срок был, теперь его нет.',
      params: { projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        project: {
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
          managerLeft: false,
          state: 'open',
          dueMoves: 1,
          accepted: 0,
          submitted: 0,
          total: 0,
          parts: [],
        },
      },
    },
    projectSilent: {
      label: 'Проект не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03',
      },
    },
    noProjects: {
      label: 'Проектов нет',
      description: 'Компания только начинает.',
      params: {},
      data: { empty: true, canStart: false, isMember: false, canEdit: false },
    },
    noneForMember: {
      label: 'Проектов нет, смотрит сотрудник',
      description: 'Ни заводить, ни заказывать ему не предлагают.',
      params: {},
      data: { empty: true, canStart: false, isMember: true, canEdit: false },
    },
    firstToStart: {
      label: 'Проектов нет, смотрит координатор',
      description: 'Ему предлагают завести первый.',
      params: {},
      data: { empty: true, canStart: true, isMember: true, canEdit: false },
    },
  },
});
