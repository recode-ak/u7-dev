import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  GetSummaryTimeUcDef,
  ListDaySummariesUcDef,
} from '@u7-dev/domain/reports/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  DaySummariesScreenDef,
  SummaryTimesScreenDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { Calendar, type Days } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { deedsOf, isClosed } from './deeds';
import { type DaySummary, summaryBlockers } from './summary-blockers';

type Screen = typeof DaySummariesScreenDef;
type Shown = NonNullable<DataOf<Screen>['summary']>;
type Words = Extract<Shown, { readonly kind: 'words' }>;
type Load = LoadContext<Screen, AppUser>;
type Address = Load['params'];
type Side = NonNullable<Address['seek']>;

/** Прочитанные дни и их итоги, от ранних к поздним. */
type Pages = {
  readonly days: Days;
  readonly all: readonly DaySummary[];
  /** Собирали ли итоги компании хоть раз. */
  readonly ever: boolean;
};
type ReadPages = (days: Days) => Promise<Pages | undefined>;

/** Назад ищем не дальше года: месяц прочитан сразу, остальные — здесь. */
const MONTHS_BACK = 11;

/** Незнакомое — как пересказ: предупредить о неточности честнее, чем смолчать. */
const MADE: ReadonlyMap<string, Words['made']> = new Map([
  ['list', 'listed'],
  ['record', 'asIs'],
  ['app', 'asIs'],
  ['none', 'asIs'],
]);

const standing = (
  { due, accepted, done = 0, total }: NonNullable<DaySummary['standing']>,
  calendar: Calendar,
) => ({
  ...(due === undefined ? {} : { due: calendar.day(due) }),
  ...(accepted === undefined || total === undefined
    ? {}
    : { goals: { accepted, done, total } }),
});

const story = (
  summary: DaySummary,
  words: NonNullable<DaySummary['words']>,
): Pick<Words, 'text' | 'made' | 'people' | 'blockers'> => ({
  text: words.text,
  made: MADE.get(summary.made) ?? 'retold',
  people: (words.people ?? []).map(({ person: { name }, text }) => ({
    ...(name === undefined ? {} : { name }),
    ...(text === undefined ? {} : { text }),
  })),
  blockers: summaryBlockers(words, summary),
});

const shown = (
  summary: DaySummary,
  all: readonly DaySummary[],
  calendar: Calendar,
  { locale, subject }: Load['context'],
): Shown => {
  const { day, from, to, timeZone, words, deeds, missed } = summary;
  // Границы — по часам компании: в них её и назвали.
  const own = new Calendar({ locale, timeZone }, to);
  const twice = all.filter((one) => one.day === day).length > 1;
  const { due, ...goals } =
    summary.standing === undefined ? {} : standing(summary.standing, calendar);
  const head = {
    day: calendar.day(day),
    ...(twice ? { span: `с ${own.moment(from)} до ${own.moment(to)}` } : {}),
    ...(due === undefined || isClosed(deeds?.state) ? {} : { due }),
    ...goals,
    missed,
  };
  if (words !== undefined) {
    return { kind: 'words', ...head, ...story(summary, words) };
  }
  if (deeds === undefined) return { kind: 'none', ...head };
  const reading = { about: summary, calendar, reader: subject?.uuid };
  return { kind: 'deeds', ...head, deeds: deedsOf(deeds, reading) };
};

/** По id; id чужой или не назван — итог за день, а за него пусто — ближайший раньше. */
const pick = (
  all: readonly DaySummary[],
  { day, summaryId }: Address,
): DaySummary | undefined =>
  all.find(({ id }) => id === summaryId) ??
  (day === undefined ? all.at(-1) : all.findLast((one) => one.day <= day));

const beside = (
  all: readonly DaySummary[],
  { id }: DaySummary,
  side: Side,
): DaySummary | undefined => {
  const index = all.findIndex((one) => one.id === id);
  return all[side === 'earlier' ? index - 1 : index + 1];
};

const join = (earlier: Pages, later: Pages): Pages => ({
  days: { from: earlier.days.from, to: later.days.to },
  all: [...earlier.all, ...later.all],
  ever: earlier.ever || later.ever,
});

/** Читает по месяцу в сторону `side`, пока не найдёт; polis замолчал — `undefined`. */
const reach = async (
  side: Side,
  start: Pages,
  read: ReadPages,
  calendar: Calendar,
  found: (all: readonly DaySummary[]) => boolean,
): Promise<Pages | undefined> => {
  let pages = start;
  for (let months = 0; !found(pages.all); months += 1) {
    if (side === 'earlier' && months === MONTHS_BACK) break;
    const days =
      side === 'earlier'
        ? calendar.before(pages.days)
        : calendar.after(pages.days);
    if (days === undefined) break;
    const more = await read(days);
    if (more === undefined) return undefined;
    pages = side === 'earlier' ? join(more, pages) : join(pages, more);
  }
  return pages;
};

/** Кнопка к соседу; в прочитанном его нет — найдёт по нажатию, а не заранее. */
const turn = (
  side: Side,
  summary: DaySummary,
  { all, days }: Pages,
  calendar: Calendar,
) => {
  const next = beside(all, summary, side);
  if (next !== undefined) {
    return { [side]: { day: next.day, summaryId: next.id } };
  }
  if (side === 'later' && calendar.after(days) === undefined) return {};
  return { [side]: { day: summary.day, summaryId: summary.id, seek: side } };
};

const named = (name: string | undefined) =>
  name === undefined ? {} : { name };

const known =
  (side: Side) =>
  ({ data }: { readonly data: DataOf<Screen> }) =>
    data[side] === undefined ? Availability.hidden() : Availability.yes();

/** Код «Итоги дней». */
export class DaySummariesScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    earlier: {
      done: ({ params: { projectId }, data }) =>
        DaySummariesScreenDef.at({ projectId, ...data.earlier }),
    },
    later: {
      done: ({ params: { projectId }, data }) =>
        DaySummariesScreenDef.at({ projectId, ...data.later }),
    },
    weeks: {
      // Листая, могли уйти далеко от дня в адресе: важен тот, что на экране.
      done: ({ params: { projectId, day }, data: { iso = day } }) =>
        WeekReportsScreenDef.at({ projectId, day: iso }),
    },
    times: { done: () => SummaryTimesScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    earlier: known('earlier'),
    later: known('later'),
    times: ({ params: { projectId } }) =>
      projectId === undefined ? Availability.yes() : Availability.hidden(),
  };

  override async load({
    params,
    read,
    context,
  }: Load): Promise<Result<DataOf<Screen>, DomainError>> {
    const { projectId, day, seek } = params;
    const calendar = new Calendar(context, this.source.clock());
    const readPages = this.reader(projectId, read);
    const [opened, first] = await Promise.all([
      projectId === undefined
        ? undefined
        : read(GetProjectUcDef, { projectId }),
      readPages(calendar.around(day)),
    ]);
    const project = opened && answered(this.source, 'имя проекта', opened);
    const silent = ok(named(project?.name));
    if (first === undefined) return silent;
    const pages = first.ever
      ? await reach(
          'earlier',
          first,
          readPages,
          calendar,
          (all) => pick(all, params) !== undefined,
        )
      : first;
    if (pages === undefined) return silent;
    // Раньше названного дня ничего нет — первый после него.
    const here = pick(pages.all, params) ?? pages.all[0];
    if (here === undefined) {
      return ok(await this.empty(project, pages.ever, read, context));
    }
    const wide =
      seek === undefined
        ? pages
        : await reach(
            seek,
            pages,
            readPages,
            calendar,
            (all) => beside(all, here, seek) !== undefined,
          );
    if (wide === undefined) return silent;
    const sought = seek && beside(wide.all, here, seek);
    const summary = sought ?? here;
    const end = sought === undefined ? seek : undefined;
    return ok({
      ...named(projectId === undefined ? summary.polis.name : project?.name),
      summary: shown(summary, wide.all, calendar, context),
      iso: summary.day,
      ...(end === 'earlier' ? {} : turn('earlier', summary, wide, calendar)),
      ...turn('later', summary, wide, calendar),
      ...(end === undefined ? {} : { end }),
    });
  }

  private reader(projectId: string | undefined, read: Load['read']): ReadPages {
    const whose =
      projectId === undefined
        ? { polisId: this.source.polisId }
        : { goalId: projectId };
    return async (days) => {
      const found = answered(
        this.source,
        'итоги дней',
        await read(ListDaySummariesUcDef, { ...whose, ...days }),
      );
      return (
        found && {
          days,
          // О компании — только её собственные: у целей свои страницы.
          all: found.summaries.filter(
            ({ goal }) => projectId !== undefined || goal === undefined,
          ),
          ever: found.upTo !== undefined,
        }
      );
    };
  }

  /** Показать нечего — тогда когда ждать: час свой у каждой компании. */
  private async empty(
    project: OutputOf<typeof GetProjectUcDef> | undefined,
    ever: boolean,
    read: Load['read'],
    { locale }: Load['context'],
  ): Promise<DataOf<Screen>> {
    const time = answered(
      this.source,
      'час итога дня',
      await read(GetSummaryTimeUcDef, {
        polisId: project?.polis.polisId ?? this.source.polisId,
      }),
    );
    if (time === undefined) return { ...named(project?.name), empty: { ever } };
    const { company, next, timeZone } = time;
    const calendar = new Calendar({ locale, timeZone }, this.source.clock());
    return {
      name: project?.name ?? company.name,
      empty: { ever, next: calendar.moment(next) },
    };
  }
}
