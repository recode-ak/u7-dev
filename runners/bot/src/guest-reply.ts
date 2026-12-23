import type { AppUser } from '@u7-dev/kernel';
import { U7DevUiSetDef, WelcomeScreenDef } from '@u7-dev/ui';
import { GuestCaller, ok, type Trace } from 'dmg-core';
import { ScreenRuntime } from 'dmg-ui';
import { MessagePreview } from 'dmg-ui/chat-ui';
import { UNKNOWN_PRESS } from './bot-texts.const';
import type { GuestReplySpec } from './guest-reply.types';
import type { PersonalUpdate } from './personal-update';
import { U7DevBotUiAppDef } from './u7-dev-bot.ui-app';

/**
 * Ответ тому, кого сейчас не узнать. Беседа без личности молчит (так устроен
 * `dmg-ui`), поэтому «Старт» гостя показывает раннер — тем же экраном и
 * представлением, но разовым сообщением: беседы у гостя нет, кнопок тоже.
 */
export class GuestReply {
  private readonly messages: MessagePreview;

  constructor(private readonly spec: GuestReplySpec) {
    this.messages = new MessagePreview(spec.views, spec.messenger.capabilities);
  }

  async send({ sender, press }: PersonalUpdate, trace: Trace): Promise<void> {
    const { messenger } = this.spec;
    if (press !== undefined) {
      await messenger.answerPress(press, UNKNOWN_PRESS);
      return;
    }
    for (const message of await this.welcome(trace)) {
      await messenger.show(String(sender.telegramId), message);
    }
  }

  private async welcome(trace: Trace) {
    const { server, codes, observer, place } = this.spec;
    const session = server.session({
      subjectId: undefined,
      channel: { name: U7DevBotUiAppDef.channel },
      resolve: async () => ok(new GuestCaller<AppUser>()),
    });
    try {
      const screen = await new ScreenRuntime({
        set: U7DevUiSetDef,
        codes,
        ucs: session,
        refresh: session,
        observer,
        app: U7DevBotUiAppDef,
      }).open(WelcomeScreenDef.at({}), {
        context: { ...place, delegate: false, readOnly: false },
        trace: trace.toJSON(),
      });
      return this.messages.screen(screen.view());
    } finally {
      session.close();
    }
  }
}
