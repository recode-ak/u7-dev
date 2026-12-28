import { GoalTaskKind } from '@u7-dev/domain/company/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { type AnyScreenDef, PlugDef } from 'dmg-ui';
import { TaskKindSocketDef } from 'open-polis/tasks-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { GoalStanding } from './goal-facts';

/** Карточка «Доделать цель» в «На мне»: сдают её не из бота. */
export const ReworkGoalPlugDef = PlugDef.define({
  name: 'reworkGoalTask',
  label: 'Доделать цель',
  description: 'Цель вернули: тому, кто её ведёт, — что доделать.',
  socket: TaskKindSocketDef,
  key: GoalTaskKind.rework,
  reads: [GetProjectUcDef],
  data: v.object({
    ...GoalStanding,
    remark: v.pipe(v.string(), v.description('Что просили доделать')),
  }),
  texts: {
    title: 'Доделай цель «{name}»',
    lines: ['Что доделать: {remark}'],
    facts: ['Проект: {project}'],
    notice: 'доделай цель «{name}», проект «{project}»',
  },
  variants: {
    project: {
      label: 'К проекту',
      description: 'Карточка проекта, где эта цель.',
      effect: 'посмотреть проект целиком',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
  },
});
