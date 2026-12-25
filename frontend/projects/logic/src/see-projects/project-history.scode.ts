import { GetHistoryUcDef } from '@u7-dev/domain/history/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { ProjectHistoryScreenDef } from '@u7-dev/ui';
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
import { Calendar } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { HistoryEntries } from './history-entry';

type Screen = typeof ProjectHistoryScreenDef;

/** Записей на странице: столько читается за раз. */
const SIZE = 10;

/** Код «Истории»: записи страницами, от новых к старым. */
export class ProjectHistoryScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    newer: {
      done: ({ params: { projectId }, data: { page } }) =>
        ProjectHistoryScreenDef.at({ projectId, page: page - 1 }),
    },
    older: {
      done: ({ params: { projectId }, data: { page } }) =>
        ProjectHistoryScreenDef.at({ projectId, page: page + 1 }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    newer: ({ data }) =>
      data.page > 1 ? Availability.yes() : Availability.hidden(),
    older: ({ data }) =>
      data.more ? Availability.yes() : Availability.hidden(),
  };

  override async load({
    params: { projectId, page = 1 },
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { clock } = this.source;
    const [found, told] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(GetHistoryUcDef, { objectId: projectId }),
    ]);
    const project = answered(this.source, 'проект', found);
    const history = answered(this.source, 'история проекта', told);
    if (project === undefined || history?.object !== 'project') {
      return ok({ page, more: false });
    }
    const { records } = history;
    const calendar = new Calendar(context, clock());
    const entries = new HistoryEntries(records, calendar);
    return ok({
      name: project.name,
      page,
      more: records.length > page * SIZE,
      entries: entries.newestFirst().slice((page - 1) * SIZE, page * SIZE),
    });
  }
}
