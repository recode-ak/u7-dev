import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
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
import { insideOf, summariesOf, type Whose } from './inside';
import { type DaySummary, summaryBlockers } from './summary-blockers';

type Screen = typeof DaySummariesScreenDef;
type Shown = NonNullable<DataOf<Screen>['summary']>;
type Words = Extract<Shown, { readonly kind: 'words' }>;
type Load = LoadContext<Screen, AppUser>;
type Address = Load['params'];
type Side = NonNullable<Address['seek']>;
type Above = NonNullable<DataOf<Screen>['above']>;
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

const named = (name: string | undefined) =>
  name === undefined ? {} : { name };

const shownIf = (there: boolean) =>
  there ? Availability.yes() : Availability.hidden();

type Shows = { readonly data: DataOf<Screen> };
const known =
  (side: Side) =>
  ({ data }: Shows) =>
    shownIf(data[side] !== undefined);
const within =
  (kind: NonNullable<DataOf<Screen>['inside']>['kind']) =>
  ({ data }: Shows) =>
    shownIf(data.inside?.kind === kind);
const over =
  (kind: Above['kind']) =>
  ({ data }: Shows) =>
    shownIf(data.above?.kind === kind);

/** Чей итог, одним ключом: названы оба — проект. */
const whoseOf = ({ projectId, polisId }: Whose): Whose =>
  projectId === undefined ? { polisId } : { projectId };

/** Кнопка есть только с данными. */
const present = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error('итога на экране нет');
  return value;
};

/** К строкам итога, что на экране. */
const down = {
  done: ({
    params,
    data: { iso, inside },
  }: Shows & { readonly params: Address }) =>
    ReportPartsScreenDef.at({
      ...whoseOf(params),
      day: present(iso),
      summaryId: present(inside?.summaryId),
    }),
};

/** Ступенью выше — за тот же день, что на экране. */
const up = {
  done: ({
    params: { day, near },
    data: { above, iso = day, to = near },
  }: Shows & { readonly params: Address }) =>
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
    projects: down,
    goals: down,
    company: up,
    project: up,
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
    projects: within('projects'),
    goals: within('goals'),
    company: over('company'),
    project: over('project'),
    // По полису недели ещё не открыть: её адрес знает только проект и компанию.
    weeks: ({ params }) =>
      shownIf(params.projectId !== undefined || this.ofCompany(params)),
    times: ({ params }) => shownIf(this.ofCompany(params)),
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
    const above = this.above(params, project);
    // Перешли с другой ступени: чужой день вместо этого молча не открываем.
    const same = near === undefined ? undefined : nearest(first.all, params);
    if (near !== undefined && day !== undefined && same === undefined) {
      return ok({
        ...named(project?.name ?? (await this.polisName(params, read))),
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
    const inside = insideOf(summary.deeds ?? {});
    // К итогу словами кнопок не прибавляем, если на него не перешли.
    const climbs = summary.words === undefined || near !== undefined;
    return ok({
      // Карточка молчит — имя знает сам итог: цели, а без неё — полиса.
      ...named(project?.name ?? (summary.goal ?? summary.polis).name),
      summary: shown(summary, wide.all, calendar, context),
      iso: summary.day,
      to: summary.to,
      ...(inside
        ? { inside: { kind: inside.kind, summaryId: summary.id } }
        : {}),
      ...(climbs && above !== undefined ? { above } : {}),
      ...(end === 'earlier' ? {} : turn('earlier', summary, wide, calendar)),
      ...turn('later', summary, wide, calendar),
      ...(end === undefined ? {} : { end }),
    });
  }

  private ofCompany({ projectId, polisId = this.source.polisId }: Whose) {
    return projectId === undefined && polisId === this.source.polisId;
  }

  /** Где стоит цель, знает её карточка; молчит — кнопки не будет. */
  private above(whose: Whose, project: Project | undefined): Above | undefined {
    if (this.ofCompany(whose)) return undefined;
    if (whose.projectId === undefined) return { kind: 'company' };
    if (project === undefined) return undefined;
    const [outer] = project.nested?.within ?? [];
    if (outer !== undefined) {
      return { kind: 'project', projectId: outer.projectId };
    }
    const { polisId } = project.polis;
    return polisId === this.source.polisId
      ? { kind: 'company' }
      : { kind: 'project', polisId };
  }

  /** Имя полиса — в самом итоге; спрашиваем, только когда итога нет. */
  private async polisName(
    { projectId, polisId = this.source.polisId }: Whose,
    read: Load['read'],
  ): Promise<string | undefined> {
    if (projectId !== undefined) return undefined;
    return answered(
      this.source,
      'имя компании',
      await read(GetPolisUcDef, { polisId }),
    )?.name;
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
      whose.projectId !== undefined || this.ofCompany(whose)
        ? (project?.name ?? time?.company.name)
        : await this.polisName(whose, read);
    if (time === undefined) return { ...named(own), empty: { ever } };
    const { next, timeZone } = time;
    const calendar = new Calendar({ locale, timeZone }, this.source.clock());
    return {
      ...named(own),
      empty: { ever, next: calendar.moment(next) },
    };
  }
}
