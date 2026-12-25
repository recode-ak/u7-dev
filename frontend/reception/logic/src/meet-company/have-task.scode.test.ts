import { describe, expect, it } from 'bun:test';
import { HaveTaskScreenDef } from '@u7-dev/ui';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  OUTSIDER,
  receptionKit,
  subjectOf,
  TEXTS,
} from '../reception-kit.fixture';

describe('экран haveTask', () => {
  it('текст страницы; контакты — за кнопкой «Обсудить заказ»', async () => {
    const { kit } = receptionKit();
    const screen = await kit.runtime.open(
      HaveTaskScreenDef.at({}),
      RuntimeKit.options({ subject: subjectOf(OUTSIDER) }),
    );
    const { data, actions } = screen.view();

    expect(data).toEqual({ text: TEXTS.order });
    expect(actions[0]).toMatchObject({ name: 'talkOrder' });
  });
});
