import { GetCurrentUcDef } from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  CurrentDeedsScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  TaskCardScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  type ParamsOf,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { currentDeeds } from '../shared/current-deeds';
import { GOAL_MARK, taskRow } from '../shared/deed-rows';
import { namedLine } from '../shared/named-line';
import { pageOf } from '../shared/page-of';
import type { ProjectsSource } from '../shared/projects-source.types';
import { carried } from '../shared/projects-view';
import { shownIf } from '../shared/shown-if';

type Screen = typeof CurrentDeedsScreenDef;
type Data = DataOf<Screen>;
type Deed = NonNullable<Data['deeds']>[number];
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };

/** Порядок «Дел»; страница — только этого списка. */
const viewOf = ({ page, ...view }: Params) => view;

const turn = ({ params }: Place, page: number) =>
  CurrentDeedsScreenDef.at({ ...params, page });

/** Код «Текущих». */
export class CurrentDeedsScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    open: {
      // Цель отсюда ни во что не вложена: её, как и проект, открывает его карточка.
      done: ({ params, data: { deeds }, input: { id } }) =>
        deeds?.find((deed) => deed.id === id)?.group === 'goals'
          ? ProjectCardScreenDef.at({ ...viewOf(params), projectId: id })
          : TaskCardScreenDef.at({ ...carried(params), taskId: id }),
    },
    first: { done: (place) => turn(place, 1) },
    more: { done: (place) => turn(place, (place.data.page ?? 1) + 1) },
    all: { done: ({ params }) => ProjectListScreenDef.at(viewOf(params)) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
  };

  override async load({
    params: { page },
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const { polisId } = this.source;
    const found = answered(
      this.source,
      '«Текущие»',
      await read(GetCurrentUcDef, { polisId }),
    );
    if (found === undefined) return ok({});
    const { goals, tasks } = currentDeeds(found);
    const all = [
      ...goals.map(({ projectId: id, name }, index): Deed => {
        const number = index + 1;
        return {
          id,
          group: 'goals',
          number,
          name,
          line: namedLine(name, undefined, `${number}. ${GOAL_MARK}`),
        };
      }),
      ...tasks.map(
        (task, index): Deed => ({
          ...taskRow(task, goals.length + index, subject?.uuid),
          group: 'tasks',
        }),
      ),
    ];
    const { items, place } = pageOf(all, { page });
    return ok({ deeds: [...items], ...place });
  }
}
