import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  NewProjectScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import type { ProjectsSource } from '../shared/projects-source.types';

type Screen = typeof NewProjectScreenDef;

const { started, startUnknown } = NewProjectScreenDef.notes;

/** Код «Нового проекта»: собрать вход и открыть то, что получилось. */
export class NewProjectScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    start: {
      command: ({ input }) => ({ companyId: this.source.polisId, ...input }),
      done: (_, { projectId }) => ({
        to: ProjectCardScreenDef.at({ projectId }),
        note: started.with(),
      }),
      // Записалось ли, неизвестно: повтор из мастера ответил бы «имя занято».
      caught: () => ({
        to: ProjectListScreenDef.at({}),
        note: startUnknown.with(),
      }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    start: ({ data }) =>
      data.canStart ? Availability.yes() : Availability.hidden(),
  };

  override async load({
    read,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId: companyId } = this.source;
    const rights = answered(
      this.source,
      'права на проекты',
      await read(GetProjectRightsUcDef, { companyId }),
    );
    const canStart = rights?.canStart;
    return ok(canStart === undefined ? {} : { canStart });
  }
}
