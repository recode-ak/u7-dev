import {
  CurrentDeedsScreenDef,
  GoalCardScreenDef,
  ProjectCardScreenDef,
  type ProjectListScreenDef,
  TaskCardScreenDef,
} from '@u7-dev/ui';
import type { DataOf, ParamsOf } from 'dmg-ui';
import { carried } from './projects-view';

type Deeds = DataOf<typeof ProjectListScreenDef>['deeds'];
type View = Omit<ParamsOf<typeof ProjectListScreenDef>, 'page'>;

/**
 * Что открывает строка дерева; порядок «Дел» едет с человеком. Цель, которая ни
 * во что не вложена, открывает, как и проект, его карточка.
 */
export const openDeed = (deeds: Deeds, id: string, view: View) => {
  const deed = deeds?.find((one) => one.id === id);
  if (deed?.kind === 'current') return CurrentDeedsScreenDef.at(view);
  if (deed === undefined || deed.kind === 'task') {
    return TaskCardScreenDef.at({ ...carried(view), taskId: id });
  }
  const { goalId } = deed;
  return goalId === undefined
    ? ProjectCardScreenDef.at({ ...view, projectId: id })
    : GoalCardScreenDef.at({ ...carried(view), goalId, projectId: id });
};
