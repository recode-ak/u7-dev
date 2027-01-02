import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { EditProjectScreenDef } from '../run-projects/edit-project.screen';
import { ProjectHistoryScreenDef } from '../see-projects/project-history.screen';
import { ProjectWorkScreenDef } from '../see-projects/project-work.screen';
import { GoalListScreenDef } from './goal-list.screen';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectListScreenDef } from './project-list.screen';
import { ProjectsPlace } from './projects-place';

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** Что о проекте нужно реже: на карточке место — открытым делам. */
export const ProjectMoreScreenDef = ScreenDef.define({
  name: 'projectMore',
  label: 'Ещё о проекте',
  description: 'Отсюда смотрят работы, историю и все цели, меняют проект.',
  params: v.strictObject({ ...ProjectsPlace, projectId: F.uuid('проекта') }),
  reads: [GetProjectUcDef, GetProjectRightsUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта; нет — проекта не прочитать'),
    ),
    current: v.pipe(
      v.optional(v.literal(true)),
      v.description('Это цель из «Текущих»; нет — проект'),
    ),
    hasGoals: v.pipe(
      v.boolean(),
      v.description('Заводили ли цели, хотя бы и закрытые'),
    ),
    canEdit: v.pipe(
      v.boolean(),
      v.description('Может ли человек менять этот проект'),
    ),
  }),
  actions: {
    work: {
      label: 'Работы',
      description: 'Работа по проекту за неделю.',
      to: (): readonly AnyScreenDef[] => [ProjectWorkScreenDef],
    },
    history: {
      label: 'История',
      description: 'Что меняли в проекте и почему.',
      to: (): readonly AnyScreenDef[] => [ProjectHistoryScreenDef],
    },
    goals: {
      label: 'Все цели',
      description: 'Цели проекта списком, и закрытые тоже.',
      to: (): readonly AnyScreenDef[] => [GoalListScreenDef],
    },
    edit: {
      label: 'Изменить',
      description:
        'Имя, результат, заказчик или срок; кнопку видит тот, кому можно.',
      to: (): readonly AnyScreenDef[] => [EditProjectScreenDef],
    },
    toProject: {
      label: 'К проекту',
      description: 'Карточка этого же проекта.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    all: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
  },
  examples: {
    mine: {
      label: 'Менять можно',
      description: 'Смотрит координатор или тот, кто ведёт.',
      params: { projectId: ID },
      data: { name: 'Сайт пекарни', hasGoals: true, canEdit: true },
    },
    others: {
      label: 'Менять нельзя, целей нет',
      description: 'Проект только завели.',
      params: { projectId: ID },
      data: { name: 'Сайт пекарни', hasGoals: false, canEdit: false },
    },
    outside: {
      label: 'Цель из «Текущих»',
      description: 'Ни во что не вложена: это цель, а не проект.',
      params: { projectId: ID },
      data: {
        name: 'Навести порядок в витрине',
        current: true,
        hasGoals: false,
        canEdit: false,
      },
    },
    silent: {
      label: 'Проект не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: { hasGoals: false, canEdit: false },
    },
  },
});
