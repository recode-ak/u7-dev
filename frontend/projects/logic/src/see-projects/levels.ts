import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  ListDaySummariesUcDef,
  ListWeeksUcDef,
} from '@u7-dev/domain/reports/contract';
import type { DaySummariesScreenDef } from '@u7-dev/ui';
import type { AnyUseCaseDef } from 'dmg-core';
import { Availability, type DataOf, type ReadPort } from 'dmg-ui';
import { answered } from '../shared/answered';
import type { Days } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';

// Ступени итога — компания, проект, цель: чей открыт, что прочесть и куда
// перейти. Одно для дня и недели.

/** Чей итог — как в адресе: проекта, полиса или, без обоих, самой компании. */
export type Whose = { readonly projectId?: string; readonly polisId?: string };
type Levels = Pick<DataOf<typeof DaySummariesScreenDef>, 'inside' | 'above'>;
export type Above = NonNullable<Levels['above']>;
type Shows = {
  readonly data: Levels & {
    readonly earlier?: unknown;
    readonly later?: unknown;
  };
};
type Reads<Uc extends AnyUseCaseDef> = ReadPort<{
  readonly reads: readonly [Uc];
}>;

type CardReads = ReadPort<{
  readonly reads: readonly [typeof GetProjectUcDef, typeof GetPolisUcDef];
}>;

/** Одним ключом: названы оба — проект. */
export const whoseOf = ({ projectId, polisId }: Whose): Whose =>
  projectId === undefined ? { polisId } : { projectId };

export const isCompany = (
  source: ProjectsSource,
  { projectId, polisId = source.polisId }: Whose,
): boolean => projectId === undefined && polisId === source.polisId;

const asked = (source: ProjectsSource, whose: Whose) => {
  const { projectId, polisId = source.polisId } = whose;
  return projectId === undefined ? { polisId } : { goalId: projectId };
};

/** Итоги названного за эти дни; о полисе — без итогов его целей. */
export const summariesOf = async (
  source: ProjectsSource,
  whose: Whose,
  days: Days,
  read: Reads<typeof ListDaySummariesUcDef>,
) => {
  const found = answered(
    source,
    'итоги дней',
    await read(ListDaySummariesUcDef, { ...asked(source, whose), ...days }),
  );
  return (
    found && {
      upTo: found.upTo,
      all: found.summaries.filter(
        ({ goal }) => whose.projectId !== undefined || goal === undefined,
      ),
    }
  );
};

/** Недели названного, задевающие эти дни. */
export const weeksOf = async (
  source: ProjectsSource,
  whose: Whose,
  days: Days,
  read: Reads<typeof ListWeeksUcDef>,
) =>
  answered(
    source,
    'итоги недель',
    await read(ListWeeksUcDef, { ...asked(source, whose), ...days }),
  )?.weeks;

const KINDS: ReadonlyMap<string | undefined, Above['kind']> = new Map([
  ['project', 'project'],
  ['department', 'department'],
]);

/** Полис ступенью выше: свой узнаём по id, прочий называем по виду. */
const toPolis = (
  source: ProjectsSource,
  { polisId, kind }: { readonly polisId: string; readonly kind?: string },
): Above =>
  polisId === source.polisId
    ? { kind: 'company' }
    : { kind: KINDS.get(kind) ?? 'upper', polisId };

/** Чей итог — по его карточке: имя, полис и чей итог ступенью выше. */
export type Card = {
  readonly name?: string;
  readonly polisId?: string;
  readonly above?: Above;
};

/**
 * Читает карточку цели или полиса. У самой компании её нет: выше некуда, а имя
 * знает итог. Где стоит цель, не прочлось — «вверх» нет; о полисе — к компании.
 */
export const cardOf = async (
  source: ProjectsSource,
  whose: Whose,
  read: CardReads,
): Promise<Card> => {
  const { projectId, polisId } = whose;
  if (projectId !== undefined) {
    const project = answered(
      source,
      'имя проекта',
      await read(GetProjectUcDef, { projectId }),
    );
    if (project === undefined) return {};
    const { name, nested, polis } = project;
    const [outer] = nested?.within ?? [];
    return {
      name,
      polisId: polis.polisId,
      above:
        outer === undefined
          ? toPolis(source, polis)
          : { kind: 'project', projectId: outer.projectId },
    };
  }
  if (polisId === undefined || isCompany(source, whose)) return {};
  const polis = answered(
    source,
    'имя полиса',
    await read(GetPolisUcDef, { polisId }),
  );
  return {
    ...named(polis?.name),
    polisId,
    // Вида родителя в ответе нет; второго чтения ради слова не делаем.
    above:
      polis?.parent === undefined
        ? { kind: 'company' }
        : toPolis(source, { polisId: polis.parent.polisId }),
  };
};

/** Имя своей компании, когда в самом итоге его нет. */
export const companyName = async (
  source: ProjectsSource,
  read: Reads<typeof GetPolisUcDef>,
): Promise<string | undefined> =>
  answered(
    source,
    'имя компании',
    await read(GetPolisUcDef, { polisId: source.polisId }),
  )?.name;

/** Имя того, чей итог, когда сам итог его не назвал. */
export const nameOf = async (
  source: ProjectsSource,
  whose: Whose,
  read: CardReads,
): Promise<string | undefined> =>
  isCompany(source, whose)
    ? companyName(source, read)
    : (await cardOf(source, whose, read)).name;

export const named = (name: string | undefined) =>
  name === undefined ? {} : { name };

export const shownIf = (there: boolean) =>
  there ? Availability.yes() : Availability.hidden();

const within =
  (kind: 'projects' | 'goals') =>
  ({ data: { inside } }: Shows) =>
    shownIf(inside?.kind === kind || inside?.kind === 'both');
const over =
  (kind: Above['kind']) =>
  ({ data }: Shows) =>
    shownIf(data.above?.kind === kind);

/** Кнопки к соседям, вниз и вверх: есть куда — видны. */
export const ways = {
  earlier: ({ data }: Shows) => shownIf(data.earlier !== undefined),
  later: ({ data }: Shows) => shownIf(data.later !== undefined),
  projects: within('projects'),
  goals: within('goals'),
  company: over('company'),
  department: over('department'),
  project: over('project'),
  upper: over('upper'),
};

/** Кнопка есть только с данными. */
export const present = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error('итога на экране нет');
  return value;
};

/** К какому списку вниз; вид называем, только когда их два. */
export const listOf = (
  kind: 'projects' | 'goals',
  inside: Levels['inside'],
) => ({
  summaryId: present(inside?.summaryId),
  ...(inside?.kind === 'both' ? { kind } : {}),
});
