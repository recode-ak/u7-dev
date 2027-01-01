import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  type DaySummaryNotificationDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type Address,
  NotificationCode,
  type NotificationDataOf,
  type NotificationLoadContext,
  type NotificationPayloadOf,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { Calendar } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { deedsOf } from './deeds';
import { summaryBlockers } from './summary-blockers';

type Note = typeof DaySummaryNotificationDef;

/** Код сообщения «Итог дня». */
export class DaySummaryNotificationCode extends NotificationCode<Note> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  /** Не прочлось — сказать без слов: второго сообщения об этом дне не будет. */
  override async load({
    payload: { companyId, summaryId, day },
    place,
    read,
  }: NotificationLoadContext<Note>): Promise<
    Result<NotificationDataOf<Note>, DomainError>
  > {
    const listed = answered(
      this.source,
      'итог дня',
      await read(ListDaySummariesUcDef, {
        polisId: companyId,
        from: day,
        to: day,
      }),
    );
    const summary = listed?.summaries.find(({ id }) => id === summaryId);
    const calendar = new Calendar(place, this.source.clock());
    const title = { day: calendar.day(day) };
    if (summary?.words !== undefined) {
      const { words } = summary;
      const blockers = summaryBlockers(words, summary);
      return ok({ ...title, words: { text: words.text, blockers } });
    }
    if (summary?.deeds === undefined) return ok(title);
    // Читателя не называем: «твоей приёмки» в общем итоге компании не говорим.
    const reading = {
      about: summary,
      ofCompany: true,
      span: 'day',
      calendar,
      reader: undefined,
    } as const;
    return ok({ ...title, deeds: deedsOf(summary.deeds, reading) });
  }

  override links(
    _data: unknown,
    { day, summaryId }: NotificationPayloadOf<Note>,
  ): readonly Address[] {
    return [DaySummariesScreenDef.at({ day, summaryId })];
  }
}
