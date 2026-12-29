import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HaveTaskScreenDef } from '../../reception/shared/have-task.screen';
import { EditProjectScreenDef } from '../run-projects/edit-project.screen';
import { NewProjectScreenDef } from '../run-projects/new-project.screen';
import { DaySummariesScreenDef } from '../see-projects/day-summaries.screen';
import { ProjectHistoryScreenDef } from '../see-projects/project-history.screen';
import { ProjectWorkScreenDef } from '../see-projects/project-work.screen';
import { CanStart } from './can-start';
import { GoalCardScreenDef } from './goal-card.screen';
import { IsMember } from './is-member';
import { ProjectFacts } from './project-facts';
import { ProjectListScreenDef } from './project-list.screen';
import { ProjectOptionsScreenDef } from './project-options.screen';
import { ProjectsPlace } from './projects-place';

const PROJECT = {
  name: 'Сайт пекарни',
  result: 'Заказы приходят с сайта, а не по телефону.',
  customer: 'Пекарня',
  manager: 'Нурлан',
  managerLeft: false,
  state: 'open',
  due: '1 июня',
  dueMoves: 0,
  goals: { accepted: 1, done: 0, submitted: 0, started: 1, total: 3 },
  waiting: [],
  started: ['Оплата'],
  company: 'Мастерская',
} as const;

/**
 * Проект: что получится, для кого, кто ведёт и что уже принято. Без `projectId` —
 * первый: раздел открывается сразу проектом, а список — кнопкой.
 */
export const ProjectCardScreenDef = ScreenDef.define({
  name: 'projectCard',
  label: 'Проект',
  description: 'Результат, заказчик, кто ведёт, срок и сколько целей принято.',
  params: v.strictObject({
    ...ProjectsPlace,
    projectId: v.optional(F.uuid('проекта')),
  }),
  reads: [
    GetProjectUcDef,
    ListProjectsUcDef,
    ListNestedGoalsUcDef,
    GetProjectRightsUcDef,
  ],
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
    place: v.pipe(
      v.optional(v.object({ number: v.number(), of: v.number() })),
      v.description('Который из листаемых; нет — открыт не из них'),
    ),
    project: v.pipe(
      v.optional(
        v.object({
          ...ProjectFacts,
          company: v.pipe(
            v.string(),
            v.description('Чей проект: она и заказчик, если делают для себя'),
          ),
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
          waiting: v.pipe(
            v.optional(v.array(v.string())),
            v.description(
              'Имена целей, которые ждут приёмки; пусто — таких нет; нет — не прочитать',
            ),
          ),
          started: v.pipe(
            v.optional(v.array(v.string())),
            v.description(
              'Имена целей, которые идут сейчас; пусто — таких нет; нет — не прочитать',
            ),
          ),
        }),
      ),
      v.description('Проект; нет — сейчас не прочитать'),
    ),
  }),
  actions: {
    goals: {
      label: 'Цели',
      description: 'Карточка цели, первой — та, что ждёт приёмки.',
      to: (): readonly AnyScreenDef[] => [GoalCardScreenDef],
    },
    work: {
      label: 'Работы',
      description: 'Работа по проекту за неделю.',
      to: (): readonly AnyScreenDef[] => [ProjectWorkScreenDef],
    },
    days: {
      label: 'Итоги дней',
      description: 'Что сделали за последний день; прежние листают.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    history: {
      label: 'История',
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
    options: {
      label: 'Опции',
      description: 'Порядок и показ закрытых.',
      to: (): readonly AnyScreenDef[] => [ProjectOptionsScreenDef],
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
      description: 'Одна цель принята, другая в работе.',
      params: { projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
        next: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        place: { number: 1, of: 2 },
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
        place: { number: 1, of: 2 },
        project: PROJECT,
      },
    },
    moved: {
      label: 'Срок переносили, ведущий ушёл',
      description: 'Цель сдана и ждёт приёмки.',
      params: { projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
        place: { number: 1, of: 1 },
        project: {
          ...PROJECT,
          managerLeft: true,
          dueMoves: 2,
          goals: { accepted: 0, done: 0, submitted: 1, started: 0, total: 1 },
          waiting: ['Оплата'],
          started: [],
        },
      },
    },
    fresh: {
      label: 'Только завели',
      description: 'Проект для себя: ни целей, ни срока, имени не прочитать.',
      params: { projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        place: { number: 1, of: 1 },
        project: {
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
          managerLeft: false,
          state: 'open',
          dueMoves: 0,
          waiting: [],
          started: [],
          company: 'Мастерская',
        },
      },
    },
    completed: {
      label: 'Проект выполнен',
      description: 'Одну цель приняли, другую закрыло приложение.',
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
          goals: { accepted: 1, done: 1, submitted: 0, started: 0, total: 2 },
          started: [],
        },
      },
    },
    stopped: {
      label: 'Проект остановлен',
      description: 'Причина названа, две цели не закончены.',
      params: { projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: '7a1c2e64-1b5d-4f0e-9c1a-2d8e6b4f3c03',
        previous: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
        place: { number: 2, of: 2 },
        project: {
          ...PROJECT,
          state: 'stopped',
          closed: '20 мая',
          reason: 'Заказчик передумал.',
          started: [],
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
        place: { number: 1, of: 1 },
        project: {
          name: 'Бот компании',
          result: 'Люди приходят к нам через бота.',
          managerLeft: false,
          state: 'open',
          dueMoves: 1,
          waiting: [],
          started: [],
          company: 'Мастерская',
        },
      },
    },
    goalsSilent: {
      label: 'Цели не прочитать',
      description: 'Счёт известен, имён нет; остальное на месте.',
      params: { projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b' },
      data: {
        empty: false,
        canStart: false,
        isMember: false,
        canEdit: false,
        projectId: 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b',
        place: { number: 1, of: 1 },
        project: {
          name: 'Сайт пекарни',
          result: 'Заказы приходят с сайта, а не по телефону.',
          managerLeft: false,
          state: 'open',
          dueMoves: 0,
          company: 'Мастерская',
          goals: { accepted: 1, done: 0, submitted: 1, started: 1, total: 3 },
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
