import { DaySummariesScreenDef, type ReportPartsScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { Calendar } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { insideOf, summariesOf } from './inside';

type Screen = typeof ReportPartsScreenDef;

/** Код «Итогов внутри»: строки того итога, с которого пришли. */
export class ReportPartsScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    open: {
      done: ({ params: { day }, input: { id }, data: { parts = [], to } }) => {
        const own = parts.some((part) => part.id === id && part.own);
        return DaySummariesScreenDef.at({
          ...(own ? { polisId: id } : { projectId: id }),
          day,
          near: to,
        });
      },
    },
  };

  override async load({
    params: { day, summaryId, ...whose },
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const words = new Calendar(context, this.source.clock()).day(day);
    const days = { from: day, to: day };
    const found = await summariesOf(this.source, whose, days, read);
    if (found === undefined) return ok({ day: words });
    const summary = found.all.find(({ id }) => id === summaryId);
    if (summary === undefined) return ok({ day: words, parts: [] });
    const { kind, parts, more } = insideOf(summary.deeds ?? {}) ?? {
      parts: [],
    };
    return ok({
      name: summary.goal?.name ?? summary.polis.name,
      day: words,
      to: summary.to,
      ...(kind === undefined ? {} : { kind }),
      parts,
      ...(more === undefined ? {} : { more }),
    });
  }
}
