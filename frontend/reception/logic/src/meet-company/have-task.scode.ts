import type { AppUser } from '@u7-dev/kernel';
import {
  type HaveTaskScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
} from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { type ActionSteps, ScreenCode } from 'dmg-ui';

type Screen = typeof HaveTaskScreenDef;

/** Код «Хочу заказать»: читать нечего, только переходы. */
export class HaveTaskScreenCode extends ScreenCode<Screen, AppUser> {
  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    howWeWork: { done: () => HowWeWorkScreenDef.at({}) },
    leader: { done: () => LeaderScreenDef.at({}) },
  };

  override async load() {
    return ok({});
  }
}
