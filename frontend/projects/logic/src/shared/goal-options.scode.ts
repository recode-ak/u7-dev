import { GoalListScreenDef, type GoalOptionsScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  type ParamsOf,
  ScreenCode,
} from 'dmg-ui';

type Screen = typeof GoalOptionsScreenDef;
type Place = { readonly params: ParamsOf<Screen> };
type Seen = { readonly data: DataOf<Screen> };

/** Цель из прежнего адреса списку не нужна. */
const listOf = ({ projectId, ...list }: Place['params']) => list;

const inOrder =
  (order: DataOf<Screen>['order']) =>
  ({ params }: Place) =>
    GoalListScreenDef.at({ ...listOf(params), order });

const withClosed =
  (closed: boolean) =>
  ({ params }: Place) =>
    GoalListScreenDef.at({ ...listOf(params), closed });

/** Выбранное сейчас названо в тексте, кнопка ему не нужна. */
const unless =
  (chosen: (data: DataOf<Screen>) => boolean) =>
  ({ data }: Seen) =>
    chosen(data) ? Availability.hidden() : Availability.yes();

/** Код «Опций»: настройки живут в адресе списка, отдельно не хранятся. */
export class GoalOptionsScreenCode extends ScreenCode<Screen> {
  override readonly actions: Partial<ActionSteps<Screen>> = {
    priority: { done: inOrder('priority') },
    plan: { done: inOrder('plan') },
    due: { done: inOrder('due') },
    showClosed: { done: withClosed(true) },
    hideClosed: { done: withClosed(false) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    priority: unless(({ order }) => order === 'priority'),
    plan: unless(({ order }) => order === 'plan'),
    due: unless(({ order }) => order === 'due'),
    showClosed: unless(({ closed }) => closed),
    hideClosed: unless(({ closed }) => !closed),
  };

  override async load({
    params: { order = 'priority', closed = true },
  }: LoadContext<Screen>) {
    return ok({ order, closed });
  }
}
