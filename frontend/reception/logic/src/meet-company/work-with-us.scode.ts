import type { AppUser } from '@u7-dev/kernel';
import {
  AboutCompanyScreenDef,
  LeaderScreenDef,
  type WorkWithUsScreenDef,
} from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { type ActionSteps, ScreenCode } from 'dmg-ui';

type Screen = typeof WorkWithUsScreenDef;

/** Код «Работать у нас»: читать нечего, только переходы. */
export class WorkWithUsScreenCode extends ScreenCode<Screen, AppUser> {
  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    about: { done: () => AboutCompanyScreenDef.at({}) },
    leader: { done: () => LeaderScreenDef.at({}) },
  };

  override async load() {
    return ok({});
  }
}
