import { GetCurrentUcDef } from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { CurrentDeedsScreenDef, ProjectListScreenDef } from '@u7-dev/ui';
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
import { DeedTree } from '../shared/deed-tree';
import { openDeed } from '../shared/open-deed';
import type { ProjectsSource } from '../shared/projects-source.types';
import { readInside } from '../shared/read-inside';
import { shownIf } from '../shared/shown-if';

type Screen = typeof CurrentDeedsScreenDef;
type Data = DataOf<Screen>;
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
      done: ({ params, data: { deeds }, input: { id } }) =>
        openDeed(deeds, id, viewOf(params)),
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
    const [outside, inside] = await Promise.all([
      read(GetCurrentUcDef, { polisId }),
      readInside(this.source, read),
    ]);
    const found = answered(this.source, '«Текущие»', outside);
    if (found === undefined) return ok({});
    const tree = new DeedTree(inside, subject?.uuid);
    return ok({
      ...tree.page(tree.outside(found), page),
      ...tree.missing,
    });
  }
}
