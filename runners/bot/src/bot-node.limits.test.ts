import { expect, it } from 'bun:test';
import { OUR_APP } from '@u7-dev/domain/company/contract';
import { projectsCodes } from '@u7-dev/fe-projects';
import { projectsChatViews, tasksChatViews } from '@u7-dev/fe-projects-chat';
import { receptionCodes } from '@u7-dev/fe-reception';
import { receptionChatViews } from '@u7-dev/fe-reception-chat';
import { U7DevUiSetDef } from '@u7-dev/ui';
import { MemoryLogger } from 'dmg-core/testing';
import { AppCodeLoaders } from 'dmg-ui';
import { AppChatViews } from 'dmg-ui/chat-ui';
import { ChatExamples, ExampleLimits } from 'dmg-ui/chat-ui/testing';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import {
  reportsChatViews,
  reportsCodes,
  tasksCodes,
} from 'open-polis/tasks-ui';

// Здесь, а не в разделах: мере нужен весь набор, а разделы друг друга не видят.

const logger = new MemoryLogger();

it('примеры всех разделов помещаются в сообщение (CH-01)', async () => {
  const examples = await ChatExamples.collect({
    set: U7DevUiSetDef,
    codes: AppCodeLoaders.ofSet(U7DevUiSetDef, [
      receptionCodes({ polisId: '', logger }),
      projectsCodes({ polisId: '', clock: () => 0, logger }),
      tasksCodes({ app: OUR_APP, logger }),
      reportsCodes({ app: OUR_APP }),
    ]),
  });
  const views = AppChatViews.ofSet(U7DevUiSetDef, [
    receptionChatViews,
    projectsChatViews,
    tasksChatViews,
    reportsChatViews,
  ]);

  expect(examples.screens().length).toBeGreaterThan(0);
  expect(
    new ExampleLimits(examples).check(views, TELEGRAM_CAPABILITIES),
  ).toEqual([]);
});
