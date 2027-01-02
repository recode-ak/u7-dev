import {
  ProjectListScreenDef,
  type ProjectOptionsScreenDef,
  SummaryTimesScreenDef,
} from '@u7-dev/ui';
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

type Screen = typeof ProjectOptionsScreenDef;
type Place = { readonly params: ParamsOf<Screen> };

/** Проект из прежнего адреса списку не нужен. */
const listOf = ({ projectId, ...view }: Place['params']) => view;

const inOrder =
  (order: DataOf<Screen>['order']) =>
  ({ params }: Place) =>
    ProjectListScreenDef.at({ ...listOf(params), order });

const withClosed =
  (closed: boolean) =>
  ({ params }: Place) =>
    ProjectListScreenDef.at({ ...listOf(params), closed });

/** Выбранное сейчас названо в тексте, кнопка ему не нужна. */
const unless =
  (chosen: (data: DataOf<Screen>) => boolean) =>
  ({ data }: { readonly data: DataOf<Screen> }) =>
    chosen(data) ? Availability.hidden() : Availability.yes();

/** Код «Опций» проектов: настройки живут в адресе списка, отдельно не хранятся. */
export class ProjectOptionsScreenCode extends ScreenCode<Screen> {
  override readonly actions: Partial<ActionSteps<Screen>> = {
    priority: { done: inOrder('priority') },
    since: { done: inOrder('since') },
    due: { done: inOrder('due') },
    showClosed: { done: withClosed(true) },
    hideClosed: { done: withClosed(false) },
    times: { done: () => SummaryTimesScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    priority: unless(({ order }) => order === 'priority'),
    since: unless(({ order }) => order === 'since'),
    due: unless(({ order }) => order === 'due'),
    showClosed: unless(({ closed }) => closed),
    hideClosed: unless(({ closed }) => !closed),
  };

  override async load({
    params: { order = 'priority', closed = false },
  }: LoadContext<Screen>) {
    return ok({ order, closed });
  }
}
