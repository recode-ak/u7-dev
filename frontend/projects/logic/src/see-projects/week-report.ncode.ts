import { ListWeeksUcDef } from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  type WeekReportNotificationDef,
  WeekReportsScreenDef,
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
import { carriedBlockers, weekReport } from './week-report';

type Note = typeof WeekReportNotificationDef;

/** Код сообщения «Итог недели». */
export class WeekReportNotificationCode extends NotificationCode<Note> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  /** Не прочлось — сказать без слов: второго сообщения об этой неделе не будет. */
  override async load({
    payload: { companyId, from, to },
    place,
    read,
  }: NotificationLoadContext<Note>): Promise<
    Result<NotificationDataOf<Note>, DomainError>
  > {
    const calendar = new Calendar(place, this.source.clock());
    const listed = answered(
      this.source,
      'итог недели',
      await read(ListWeeksUcDef, { polisId: companyId, from: to, to }),
    );
    const week = listed?.weeks.find((one) => one.to === to);
    // Читателя не называем: «твоей приёмки» в общем итоге компании не говорим.
    const asker = {
      about: { polis: { polisId: companyId } },
      ofCompany: true,
      name: undefined,
      reader: undefined,
    };
    const report = week && weekReport(week, asker, calendar);
    return ok({
      words: calendar.span({ from, to }),
      ...(report && { report }),
      carried: week
        ? carriedBlockers(week, undefined, calendar)
        : { shown: [], more: 0 },
    });
  }

  override links(
    _data: unknown,
    { to, lastDay }: NotificationPayloadOf<Note>,
  ): readonly Address[] {
    return [
      WeekReportsScreenDef.at({ day: to }),
      ...(lastDay ? [DaySummariesScreenDef.at(lastDay)] : []),
    ];
  }
}
