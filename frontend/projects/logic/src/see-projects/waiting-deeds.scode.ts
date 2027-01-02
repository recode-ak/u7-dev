import type { AppUser } from '@u7-dev/kernel';
import {
  GoalCardScreenDef,
  ProjectListScreenDef,
  TaskCardScreenDef,
  WaitingDeedsScreenDef,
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
import { GOAL_MARK } from '../shared/deed-rows';
import { namedLine } from '../shared/named-line';
import { pageOf } from '../shared/page-of';
import type { ProjectsSource } from '../shared/projects-source.types';
import { carried } from '../shared/projects-view';
import { shownIf } from '../shared/shown-if';
import { readWaitingDeeds } from '../shared/waiting-deeds';

type Screen = typeof WaitingDeedsScreenDef;
type Data = DataOf<Screen>;
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };

/** Порядок «Дел»; страница — только этого списка. */
const viewOf = ({ page, ...view }: Params) => view;

const turn = ({ params }: Place, page: number) =>
  WaitingDeedsScreenDef.at({ ...params, page });

/** Код «Кого ждут дела». */
export class WaitingDeedsScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    open: {
      done: ({ params, data: { deeds }, input: { id } }) => {
        const goalId = deeds.find((deed) => deed.id === id)?.goalId;
        return goalId === undefined
          ? TaskCardScreenDef.at({ ...carried(params), taskId: id })
          : GoalCardScreenDef.at({
              ...carried(params),
              goalId,
              projectId: id,
            });
      },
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
    const { deeds, unread } = await readWaitingDeeds(
      this.source,
      read,
      subject?.uuid,
    );
    const { items, place } = pageOf(deeds, { page });
    return ok({
      deeds: items.map((deed) => {
        const number = deeds.indexOf(deed) + 1;
        const mark = deed.kind === 'goal' ? GOAL_MARK : '';
        return {
          ...deed,
          number,
          line: namedLine(deed.name, undefined, `${number}. ${mark}`),
        };
      }),
      ...place,
      ...(unread.length === 0 ? {} : { unread: [...unread] }),
    });
  }
}
