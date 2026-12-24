import type { AppUser } from '@u7-dev/kernel';
import { type HelpScreenDef, LeaderScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { type ActionSteps, ScreenCode } from 'dmg-ui';

type Screen = typeof HelpScreenDef;

/** Код «Помощи»: читать нечего, только переход. */
export class HelpScreenCode extends ScreenCode<Screen, AppUser> {
  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    leader: { done: () => LeaderScreenDef.at({}) },
  };

  override async load() {
    return ok({});
  }
}
