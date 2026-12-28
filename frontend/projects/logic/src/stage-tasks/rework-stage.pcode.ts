import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  ProjectCardScreenDef,
  type ReworkStagePlugDef,
  StageTaskRefs,
} from '@u7-dev/ui';
import {
  PlugCode,
  type PlugGoes,
  type PlugLoadContext,
  type PlugLoaded,
} from 'dmg-ui';
import * as v from 'valibot';
import { clipped, stageOfTask } from './stage-of-task';

type Plug = typeof ReworkStagePlugDef;

/** Код карточки «Доделать стадию»: сдали снова — дела нет. */
export class ReworkStagePlugCode extends PlugCode<Plug> {
  override readonly go: PlugGoes<Plug> = {
    project: ({ data: { projectId } }) =>
      ProjectCardScreenDef.at({ projectId }),
  };

  override async load({
    given,
    read,
  }: PlugLoadContext<Plug>): Promise<PlugLoaded<Plug> | undefined> {
    const { projectId, stage: number } = v.parse(StageTaskRefs, given.refs);
    const about = stageOfTask(
      await read(GetProjectUcDef, { projectId }),
      number,
    );
    if (about === undefined) return undefined;
    const { project, stage } = about;
    if (stage.state !== 'started' || stage.returned === undefined) {
      return undefined;
    }
    return {
      data: {
        projectId,
        project: project.name,
        name: stage.name,
        remark: clipped(stage.returned.words.text),
      },
      take: {},
    };
  }
}
