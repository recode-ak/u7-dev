import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { GetSummaryTimeUcDef } from '@u7-dev/domain/reports/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  DaySummariesScreenDef,
  ReportPartsScreenDef,
  SummaryTimesScreenDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { Calendar, type Days } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { isClosed } from './deed-goals';
import { deedsOf } from './deeds';
import { kindOf } from './inside';
import {
  aboveOf,
  isCompany,
  listOf,
  named,
  polisName,
  present,
  shownIf,
  summariesOf,
  type Whose,
  ways,
  whoseOf,
} from './levels';
import { type DaySummary, summaryBlockers } from './summary-blockers';

type Screen = typeof DaySummariesScreenDef;
type Shown = NonNullable<DataOf<Screen>['summary']>;
type Words = Extract<Shown, { readonly kind: 'words' }>;
type Load = LoadContext<Screen, AppUser>;
type Address = Load['params'];
type Side = NonNullable<Address['seek']>;
type Project = OutputOf<typeof GetProjectUcDef>;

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
  ofCompany: boolean,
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
  const reading = {
    about: summary,
    ofCompany,
    span: 'day',
    calendar,
    reader: subject?.uuid,
  } as const;
  return { kind: 'deeds', ...head, deeds: deedsOf(deeds, reading) };
};

/** Итог за этот же день; их два — тот, что кончился ближе к названному часу. */
const nearest = (
  all: readonly DaySummary[],
  { day, near = 0 }: Address,
): DaySummary | undefined =>
  all
    .filter((one) => one.day === day)
    .toSorted((a, b) => Math.abs(a.to - near) - Math.abs(b.to - near))[0];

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

type Acting = {
  readonly params: Address;
  readonly data: DataOf<Screen>;
};
/** К строкам итога, что на экране. */
const down = (kind: 'projects' | 'goals') => ({
  done: ({ params, data: { iso, inside } }: Acting) =>
    ReportPartsScreenDef.at({
      ...whoseOf(params),
      day: present(iso),
      ...listOf(kind, inside),
    }),
});

/** Ступенью выше — за тот же день, что на экране. */
const up = {
  done: ({
    params: { day, near },
    data: { above, iso = day, to = near },
  }: Acting) =>
    DaySummariesScreenDef.at({
      projectId: above?.projectId,
      polisId: above?.polisId,
      day: iso,
      near: to,
    }),
};

/** Код «Итоги дней». */
export class DaySummariesScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    earlier: {
      done: ({ params, data }) =>
        DaySummariesScreenDef.at({ ...whoseOf(params), ...data.earlier }),
    },
    later: {
      done: ({ params, data }) =>
        DaySummariesScreenDef.at({ ...whoseOf(params), ...data.later }),
    },
    projects: down('projects'),
    goals: down('goals'),
    company: up,
    project: up,
    weeks: {
      // Листая, могли уйти далеко от дня в адресе: важен тот, что на экране.
      done: ({ params, data: { iso = params.day } }) =>
        WeekReportsScreenDef.at({ ...whoseOf(params), day: iso }),
    },
    times: { done: () => SummaryTimesScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    ...ways,
    times: ({ params }) => shownIf(isCompany(this.source, params)),
  };

  override async load({
    params,
    read,
    context,
  }: Load): Promise<Result<DataOf<Screen>, DomainError>> {
    const { projectId, day, near, seek } = params;
    const calendar = new Calendar(context, this.source.clock());
    const readPages: ReadPages = async (days) => {
      const found = await summariesOf(this.source, params, days, read);
      return found && { days, all: found.all, ever: found.upTo !== undefined };
    };
    const [opened, first] = await Promise.all([
      projectId === undefined
        ? undefined
        : read(GetProjectUcDef, { projectId }),
      readPages(calendar.around(day)),
    ]);
    const project = opened && answered(this.source, 'имя проекта', opened);
    const silent = ok(named(project?.name));
    if (first === undefined) return silent;
    const above = aboveOf(this.source, params, project);
    // Перешли с другой ступени: чужой день вместо этого молча не открываем.
    const same = near === undefined ? undefined : nearest(first.all, params);
    if (near !== undefined && day !== undefined && same === undefined) {
      return ok({
        ...named(project?.name ?? (await polisName(this.source, params, read))),
        missing: calendar.day(day),
        ...(above === undefined ? {} : { above }),
      });
    }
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
    const here = same ?? pick(pages.all, params) ?? pages.all[0];
    if (here === undefined) {
      return ok(await this.empty(params, project, pages.ever, read, context));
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
    const inside = kindOf(summary.deeds ?? {});
    // К итогу словами кнопок не прибавляем, если на него не перешли.
    const climbs = summary.words === undefined || near !== undefined;
    return ok({
      // Карточка молчит — имя знает сам итог: цели, а без неё — полиса.
      ...named(project?.name ?? (summary.goal ?? summary.polis).name),
      summary: shown(
        summary,
        wide.all,
        calendar,
        context,
        isCompany(this.source, params),
      ),
      iso: summary.day,
      to: summary.to,
      ...(inside ? { inside: { kind: inside, summaryId: summary.id } } : {}),
      ...(climbs && above !== undefined ? { above } : {}),
      ...(end === 'earlier' ? {} : turn('earlier', summary, wide, calendar)),
      ...turn('later', summary, wide, calendar),
      ...(end === undefined ? {} : { end }),
    });
  }

  /** Показать нечего — тогда когда ждать: час свой у каждой компании. */
  private async empty(
    whose: Whose,
    project: Project | undefined,
    ever: boolean,
    read: Load['read'],
    { locale }: Load['context'],
  ): Promise<DataOf<Screen>> {
    const time = answered(
      this.source,
      'час итога дня',
      await read(GetSummaryTimeUcDef, {
        polisId: project?.polis.polisId ?? whose.polisId ?? this.source.polisId,
      }),
    );
    // Час — у компании, где стоит полис: её имя за его имя не выдаём.
    const own =
      whose.projectId !== undefined || isCompany(this.source, whose)
        ? (project?.name ?? time?.company.name)
        : await polisName(this.source, whose, read);
    if (time === undefined) return { ...named(own), empty: { ever } };
    const { next, timeZone } = time;
    const calendar = new Calendar({ locale, timeZone }, this.source.clock());
    return {
      ...named(own),
      empty: { ever, next: calendar.moment(next) },
    };
  }
}
