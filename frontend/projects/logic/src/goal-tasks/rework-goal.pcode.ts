import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  GoalTaskRefs,
  ProjectCardScreenDef,
  type ReworkGoalPlugDef,
} from '@u7-dev/ui';
import {
  PlugCode,
  type PlugGoes,
  type PlugLoadContext,
  type PlugLoaded,
} from 'dmg-ui';
import * as v from 'valibot';
import { clipped, goalOfTask } from './goal-of-task';

type Plug = typeof ReworkGoalPlugDef;

/** Код карточки «Доделать цель»: сдали снова — дела нет. */
export class ReworkGoalPlugCode extends PlugCode<Plug> {
  override readonly go: PlugGoes<Plug> = {
    project: ({ data: { topId } }) =>
      ProjectCardScreenDef.at({ projectId: topId }),
  };

  override async load({
    given,
    read,
  }: PlugLoadContext<Plug>): Promise<PlugLoaded<Plug> | undefined> {
    const { projectId } = v.parse(GoalTaskRefs, given.refs);
    const about = goalOfTask(await read(GetProjectUcDef, { projectId }));
    if (about === undefined) return undefined;
    const { goal, standing } = about;
    if (goal.step !== 'started' || goal.returned === undefined) {
      return undefined;
    }
    return {
      data: {
        ...standing,
        remark: clipped(goal.returned.words.text),
      },
      take: {},
    };
  }
}
