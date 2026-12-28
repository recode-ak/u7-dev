import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  type AcceptStagePlugDef,
  ProjectCardScreenDef,
  StageTaskRefs,
  USUAL_WORDS,
} from '@u7-dev/ui';
import {
  Availability,
  type PlugAvailabilityFns,
  type PlugChoicesFns,
  PlugCode,
  type PlugCommands,
  type PlugDataOf,
  type PlugDefaultsFns,
  type PlugGoes,
  type PlugLoadContext,
  type PlugLoaded,
} from 'dmg-ui';
import * as v from 'valibot';
import type { ProjectsSource } from '../shared/projects-source.types';
import { asksWhoChecked, WHO_CHECKED } from '../shared/who-checked.const';
import { clipped, stageOfTask } from './stage-of-task';

type Plug = typeof AcceptStagePlugDef;

const usual = () => ({ words: USUAL_WORDS });

/** Код карточки «Принять стадию»: правила решения — те же, что у карточки стадии. */
export class AcceptStagePlugCode extends PlugCode<Plug> {
  constructor(private readonly source: Pick<ProjectsSource, 'polisId'>) {
    super();
  }

  override readonly commands: PlugCommands<Plug> = {
    accept: ({ data, input: { words } }) => ({
      ...this.whose(data),
      words,
      basis: 'own',
    }),
    acceptOrdered: ({ data, input: { words, basis } }) => ({
      ...this.whose(data),
      words,
      basis,
    }),
    giveBack: ({ data, input: { words } }) => ({ ...this.whose(data), words }),
  };

  override readonly go: PlugGoes<Plug> = {
    project: ({ data: { projectId } }) =>
      ProjectCardScreenDef.at({ projectId }),
  };

  override readonly availability: Partial<PlugAvailabilityFns<Plug>> = {
    accept: ({ data: { ordered } }) =>
      ordered ? Availability.hidden() : Availability.yes(),
    acceptOrdered: ({ data: { ordered } }) =>
      ordered ? Availability.yes() : Availability.hidden(),
  };

  override readonly choices: Partial<PlugChoicesFns<Plug>> = {
    acceptOrdered: () => ({ basis: WHO_CHECKED }),
  };

  override readonly defaults: Partial<PlugDefaultsFns<Plug>> = {
    accept: usual,
    acceptOrdered: usual,
  };

  /** Приняли, вернули или решает другой — дела нет. */
  override async load({
    given,
    read,
  }: PlugLoadContext<Plug>): Promise<PlugLoaded<Plug> | undefined> {
    const { projectId, stage: number } = v.parse(StageTaskRefs, given.refs);
    const [found, rights] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, {
        companyId: this.source.polisId,
        projectId,
      }),
    ]);
    const about = stageOfTask(found, number);
    if (about === undefined) return undefined;
    if (!rights.ok) {
      throw new Error(`задача о стадии: отказ прав ${rights.error.code}`);
    }
    const { project, stage } = about;
    const { submission } = stage;
    if (stage.state !== 'submitted' || submission === undefined) {
      return undefined;
    }
    const { canAccept } = rights.value;
    // Нет ответа — open-polis не ответил правам: дело, может быть, ждёт.
    if (canAccept === undefined) {
      throw new Error('задача о стадии: права не прочитаны');
    }
    if (!canAccept) return undefined;
    return {
      data: {
        projectId,
        project: project.name,
        ordered: asksWhoChecked(project),
        stage: stage.stage,
        name: stage.name,
        result: clipped(stage.result),
        check: clipped(stage.check),
        ready: clipped(submission.ready.text),
        where: clipped(submission.where.text),
      },
      take: {},
    };
  }

  private whose({ projectId, stage }: PlugDataOf<Plug>) {
    return { companyId: this.source.polisId, projectId, stage };
  }
}
