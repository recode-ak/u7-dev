import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  ListDaySummariesUcDef,
  ListWeeksUcDef,
} from '@u7-dev/domain/reports/contract';
import type { DaySummariesScreenDef } from '@u7-dev/ui';
import type { AnyUseCaseDef, OutputOf } from 'dmg-core';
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

/** Имя полиса, когда в самом итоге его нет. */
export const polisName = async (
  source: ProjectsSource,
  { projectId, polisId = source.polisId }: Whose,
  read: Reads<typeof GetPolisUcDef>,
): Promise<string | undefined> => {
  if (projectId !== undefined) return undefined;
  return answered(
    source,
    'имя компании',
    await read(GetPolisUcDef, { polisId }),
  )?.name;
};

/** Имя того, чей итог, когда сам итог его не назвал. */
export const nameOf = async (
  source: ProjectsSource,
  whose: Whose,
  read: ReadPort<{
    readonly reads: readonly [typeof GetProjectUcDef, typeof GetPolisUcDef];
  }>,
): Promise<string | undefined> => {
  const { projectId } = whose;
  if (projectId === undefined) return polisName(source, whose, read);
  return answered(
    source,
    'имя проекта',
    await read(GetProjectUcDef, { projectId }),
  )?.name;
};

/** Ступень выше: где стоит цель, знает её карточка; молчит — кнопки не будет. */
export const aboveOf = (
  source: ProjectsSource,
  whose: Whose,
  project: OutputOf<typeof GetProjectUcDef> | undefined,
): Above | undefined => {
  if (isCompany(source, whose)) return undefined;
  if (whose.projectId === undefined) return { kind: 'company' };
  if (project === undefined) return undefined;
  const [outer] = project.nested?.within ?? [];
  if (outer !== undefined) {
    return { kind: 'project', projectId: outer.projectId };
  }
  const { polisId } = project.polis;
  return polisId === source.polisId
    ? { kind: 'company' }
    : { kind: 'project', polisId };
};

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
  project: over('project'),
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
