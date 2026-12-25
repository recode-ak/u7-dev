import { expect, it } from 'bun:test';
import { projectsCodes } from '@u7-dev/fe-projects';
import { projectsChatViews } from '@u7-dev/fe-projects-chat';
import { receptionCodes } from '@u7-dev/fe-reception';
import { receptionChatViews } from '@u7-dev/fe-reception-chat';
import { U7DevUiSetDef } from '@u7-dev/ui';
import { AppCodeLoaders } from 'dmg-ui';
import { AppChatViews } from 'dmg-ui/chat-ui';
import { ChatExamples, ExampleLimits } from 'dmg-ui/chat-ui/testing';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';

// Здесь, а не в разделах: мере нужен весь набор, а разделы друг друга не видят.

const logger = { error: () => {} };

it('примеры всех разделов помещаются в сообщение (CH-01)', async () => {
  const examples = await ChatExamples.collect({
    set: U7DevUiSetDef,
    codes: AppCodeLoaders.ofSet(U7DevUiSetDef, [
      receptionCodes({ polisId: '', logger }),
      projectsCodes({ polisId: '', clock: () => 0, logger }),
    ]),
  });
  const views = AppChatViews.ofSet(U7DevUiSetDef, [
    receptionChatViews,
    projectsChatViews,
  ]);

  expect(examples.screens().length).toBeGreaterThan(0);
  expect(
    new ExampleLimits(examples).check(views, TELEGRAM_CAPABILITIES),
  ).toEqual([]);
});
