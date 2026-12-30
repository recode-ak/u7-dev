import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  type AcceptGoalPlugDef,
  GoalTaskRefs,
  ProjectCardScreenDef,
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
import { byAgent } from '../shared/by-agent';
import type { ProjectsSource } from '../shared/projects-source.types';
import { asksWhoChecked, WHO_CHECKED } from '../shared/who-checked.const';
import { clipped, goalOfTask } from './goal-of-task';

type Plug = typeof AcceptGoalPlugDef;

const usual = () => ({ words: USUAL_WORDS });

/** Код карточки «Принять цель»: правила решения — те же, что у карточки цели. */
export class AcceptGoalPlugCode extends PlugCode<Plug> {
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
    project: ({ data: { topId } }) =>
      ProjectCardScreenDef.at({ projectId: topId }),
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
    const { projectId } = v.parse(GoalTaskRefs, given.refs);
    const [found, rights] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, {
        companyId: this.source.polisId,
        projectId,
      }),
    ]);
    const about = goalOfTask(found);
    if (about === undefined) return undefined;
    if (!rights.ok) {
      throw new Error(`задача о цели: отказ прав ${rights.error.code}`);
    }
    const { goal, standing } = about;
    const { submission, check } = goal;
    if (goal.step !== 'submitted' || submission === undefined) {
      return undefined;
    }
    const { canAccept } = rights.value;
    // Нет ответа — open-polis не ответил правам: дело, может быть, ждёт.
    if (canAccept === undefined) {
      throw new Error('задача о цели: права не прочитаны');
    }
    if (!canAccept) return undefined;
    return {
      data: {
        projectId,
        ...standing,
        ordered: asksWhoChecked(goal),
        result: clipped(goal.result),
        ...(check === undefined ? {} : { check: clipped(check) }),
        ready: clipped(submission.ready.text),
        where: clipped(submission.where.text),
        ...byAgent(submission),
      },
      take: {},
    };
  }

  private whose({ projectId }: PlugDataOf<Plug>) {
    return { companyId: this.source.polisId, projectId };
  }
}
