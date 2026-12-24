import type { AppUser } from '@u7-dev/kernel';
import { type HowWeWorkScreenDef, LeaderScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { type ActionSteps, ScreenCode } from 'dmg-ui';

type Screen = typeof HowWeWorkScreenDef;

/** Код «Как мы работаем»: читать нечего, только переходы. */
export class HowWeWorkScreenCode extends ScreenCode<Screen, AppUser> {
  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    leader: { done: () => LeaderScreenDef.at({}) },
  };

  override async load() {
    return ok({});
  }
}
