import { StageCardScreenDef, type StageOptionsScreenDef } from '@u7-dev/ui';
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

type Screen = typeof StageOptionsScreenDef;
type Place = { readonly params: ParamsOf<Screen> };
type Seen = { readonly data: DataOf<Screen> };

/** Порядок сменили — листаем заново, с первой. */
const inOrder =
  (order: DataOf<Screen>['order']) =>
  ({ params: { stage: _, ...place } }: Place) =>
    StageCardScreenDef.at({ ...place, order });

const withAccepted =
  (accepted: boolean) =>
  ({ params }: Place) =>
    StageCardScreenDef.at({ ...params, accepted });

/** Выбранное сейчас названо в тексте, кнопка ему не нужна. */
const unless =
  (chosen: (data: DataOf<Screen>) => boolean) =>
  ({ data }: Seen) =>
    chosen(data) ? Availability.hidden() : Availability.yes();

/** Код «Опций»: настройки живут в адресе карточки, отдельно не хранятся. */
export class StageOptionsScreenCode extends ScreenCode<Screen> {
  override readonly actions: Partial<ActionSteps<Screen>> = {
    priority: { done: inOrder('priority') },
    plan: { done: inOrder('plan') },
    due: { done: inOrder('due') },
    showAccepted: { done: withAccepted(true) },
    hideAccepted: { done: withAccepted(false) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    priority: unless(({ order }) => order === 'priority'),
    plan: unless(({ order }) => order === 'plan'),
    due: unless(({ order }) => order === 'due'),
    showAccepted: unless(({ accepted }) => accepted),
    hideAccepted: unless(({ accepted }) => !accepted),
  };

  override async load({
    params: { order = 'priority', accepted = false },
  }: LoadContext<Screen>) {
    return ok({ order, accepted });
  }
}
