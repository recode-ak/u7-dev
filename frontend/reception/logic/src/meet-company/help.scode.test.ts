import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { HelpScreenDef } from '@u7-dev/ui';
import { CoreErrors } from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  COMPANY,
  OUTSIDER,
  receptionKit,
  subjectOf,
} from '../reception-kit.fixture';

// «Помощь» о задачах — только своим: у постороннего их нет.

const open = async (subject?: object, silent = false) => {
  const { kit } = receptionKit();
  if (silent) {
    kit.ucs.answer(
      GetPolisUcDef,
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'open-polis' }),
    );
  }
  const screen = await kit.runtime.open(
    HelpScreenDef.at({}),
    RuntimeKit.options({ subject }),
  );
  return screen.view().data;
};

describe('экран help', () => {
  it('руководителю — о задачах, постороннему и неузнанному — нет', async () => {
    const leader = subjectOf(COMPANY.leader.personId);
    expect(await open(leader)).toEqual({ ours: true });
    expect(await open(subjectOf(OUTSIDER))).toEqual({ ours: false });
    expect(await open()).toEqual({ ours: false });
  });

  it('open-polis молчит — страница открывается, о задачах сказано', async () => {
    expect(await open(subjectOf(OUTSIDER), true)).toEqual({ ours: true });
  });
});
