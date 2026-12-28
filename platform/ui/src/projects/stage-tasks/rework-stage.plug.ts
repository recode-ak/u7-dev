import { StageTaskKind } from '@u7-dev/domain/company/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, PlugDef } from 'dmg-ui';
import { TaskKindSocketDef } from 'open-polis/tasks-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../shared/project-card.screen';

/** Карточка «Доделать стадию» в «Моих задачах»: сдают её не из бота. */
export const ReworkStagePlugDef = PlugDef.define({
  name: 'reworkStageTask',
  label: 'Доделать стадию',
  description: 'Стадию вернули: менеджеру проекта — что доделать.',
  socket: TaskKindSocketDef,
  key: StageTaskKind.rework,
  reads: [GetProjectUcDef],
  data: v.object({
    projectId: F.uuid('проекта'),
    project: v.pipe(v.string(), v.description('Имя проекта')),
    name: v.pipe(v.string(), v.description('Имя стадии')),
    remark: v.pipe(v.string(), v.description('Что просили доделать')),
  }),
  texts: {
    title: 'Доделай стадию «{name}»',
    lines: ['Что доделать: {remark}'],
    facts: ['Проект: {project}'],
    notice: 'доделай стадию «{name}», проект «{project}»',
  },
  variants: {
    project: {
      label: 'К проекту',
      description: 'Карточка проекта, где эта стадия.',
      effect: 'посмотреть проект целиком',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
  },
});
