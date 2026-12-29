import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetSummaryTimeUcDef,
  GetWeekTimeUcDef,
} from '@u7-dev/domain/reports/contract';
import type { AppUser } from '@u7-dev/kernel';
import { parseHour, parseWeekTime, SummaryTimesScreenDef } from '@u7-dev/ui';
import { CoreErrors, type DomainError, ok, type Result } from 'dmg-core';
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

type Screen = typeof SummaryTimesScreenDef;

const { changed, same, changeUnknown } = SummaryTimesScreenDef.notes;

/** Любой конец правки — та же страница: на ней видно, что действует. */
const finish = {
  done: () => ({ to: SummaryTimesScreenDef.at({}), note: changed.with() }),
  caught: (_place: unknown, { code }: DomainError) => ({
    to: SummaryTimesScreenDef.at({}),
    note:
      code === CoreErrors.SERVICE_UNAVAILABLE.code
        ? changeUnknown.with()
        : same.with(),
  }),
};

/** Схема поля пропускает только понятное, а кнопка есть только с данными. */
const known = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error('расписание не разобрано');
  return value;
};

/** Код «Когда собирают итоги»; право и правила — у open-polis. */
export class SummaryTimesScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    changeDay: {
      command: ({ data: { day }, input: { hour } }) => ({
        polisId: this.source.polisId,
        hour: known(parseHour(hour)),
        timeZone: known(day).timeZone,
      }),
      ...finish,
    },
    changeWeek: {
      command: ({ input: { time } }) => ({
        polisId: this.source.polisId,
        time: known(parseWeekTime(time)),
      }),
      ...finish,
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    changeDay: ({ data: { canEdit, day } }) =>
      canEdit && day ? Availability.yes() : Availability.hidden(),
    changeWeek: ({ data: { canEdit, week } }) =>
      canEdit && week ? Availability.yes() : Availability.hidden(),
  };

  override async load({
    read,
    context: { locale, subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const { polisId, clock } = this.source;
    const [found, dayTime, weekTime] = await Promise.all([
      read(GetPolisUcDef, { polisId }),
      read(GetSummaryTimeUcDef, { polisId }),
      read(GetWeekTimeUcDef, { polisId }),
    ]);
    const polis = answered(this.source, 'компания', found);
    const day = answered(this.source, 'час итога дня', dayTime);
    const week = answered(this.source, 'расписание недели', weekTime);
    const name = polis?.name ?? day?.company.name ?? week?.company.name;
    const calendar = (timeZone: string) =>
      new Calendar({ locale, timeZone }, clock());
    return ok({
      ...(name === undefined ? {} : { name }),
      ...(day && {
        day: {
          hour: day.hour,
          next: calendar(day.timeZone).moment(day.next),
          timeZone: day.timeZone,
        },
      }),
      ...(week && {
        week: {
          weekday: week.weekday,
          hour: week.hour,
          words: calendar(week.timeZone).span(week.week),
          ...(week.week.gatherAt <= clock()
            ? {}
            : { gather: calendar(week.timeZone).moment(week.week.gatherAt) }),
        },
      }),
      ...(polis && {
        canEdit: polis.members.some(
          ({ person, organizerSince }) =>
            organizerSince !== undefined && person.personId === subject?.uuid,
        ),
      }),
    });
  }
}
