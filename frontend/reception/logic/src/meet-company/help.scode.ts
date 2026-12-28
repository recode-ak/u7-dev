import type { AppUser } from '@u7-dev/kernel';
import {
  type HelpScreenDef,
  OrderContactScreenDef,
  WorkContactScreenDef,
} from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { type ActionSteps, type LoadContext, ScreenCode } from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { isOurs } from '../shared/is-ours';
import { readCompany } from '../shared/read-company';

type Screen = typeof HelpScreenDef;

/** Код «Помощи»: узнаёт, свой ли человек, — своим рассказываем и о задачах. */
export class HelpScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    talkOrder: { done: () => OrderContactScreenDef.at({}) },
    talkWork: { done: () => WorkContactScreenDef.at({}) },
  };

  override async load({
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>) {
    if (subject === undefined) return ok({ ours: false });
    const polis = await readCompany(this.company, read);
    return ok({ ours: isOurs(polis, subject.uuid) });
  }
}
