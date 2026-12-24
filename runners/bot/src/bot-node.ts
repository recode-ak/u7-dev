import { projectsCodes } from '@u7-dev/fe-projects';
import { projectsChatViews } from '@u7-dev/fe-projects-chat';
import { receptionCodes } from '@u7-dev/fe-reception';
import { receptionChatViews } from '@u7-dev/fe-reception-chat';
import type { AppUser } from '@u7-dev/kernel';
import { U7DevUiSetDef } from '@u7-dev/ui';
import { Trace } from 'dmg-core';
import { AppCodeLoaders, type UiObserver } from 'dmg-ui';
import {
  AppChatViews,
  Conversations,
  MemoryConversationStore,
} from 'dmg-ui/chat-ui';
import { ApiAppDispatch, LoggedUiObserver, UiServer } from 'dmg-ui/server';
import {
  TelegramEntryTable,
  TelegramMenu,
  TelegramMessenger,
  TelegramUpdates,
} from 'dmg-ui/tg-bot';
import { ENTRY_POINTS } from './bot-entries.const';
import type { BotNodeSpec } from './bot-node.types';
import { BOT_TEXTS } from './bot-texts.const';
import { errorTrace } from './error-trace';
import { GuestReply } from './guest-reply';
import { type PersonalUpdate, personalUpdate } from './personal-update';
import { U7DevBotUiAppDef } from './u7-dev-bot.ui-app';

const SOURCE = 'BotNode';

/** Своего пояса и языка бот у человека не спрашивает: место — Уральск. */
const PLACE = { locale: 'ru-RU', timeZone: 'Asia/Oral' } as const;

/**
 * Узел бота над приложением и портом Bot API: ни сети, ни токена не знает.
 * Личное обращение сначала узнаёт open-users — незнакомый там и записывается, —
 * затем идёт в беседу. Не узнать — отвечает `GuestReply`. Беседы — в памяти:
 * после перезапуска прежняя кнопка устарела и показывает «Старт» заново.
 */
export class BotNode {
  private readonly app: BotNodeSpec['app'];
  private readonly requestIds: () => string;
  /** Номер собеседника → uuid: кого узнали в этом процессе. */
  private readonly known = new Map<string, string>();
  private readonly conversations: Conversations<AppUser>;
  private readonly updates: TelegramUpdates;
  private readonly menu: TelegramMenu;
  private readonly guests: GuestReply;

  constructor(spec: BotNodeSpec) {
    const { app, api, bot, polisId } = spec;
    const { logger, clock } = app.context;
    this.app = app;
    this.requestIds = spec.ids?.requestIds ?? (() => crypto.randomUUID());
    const server = new UiServer<AppUser>({
      set: U7DevUiSetDef,
      dispatch: new ApiAppDispatch(app.api),
      context: app.context,
    });
    const codes = AppCodeLoaders.of(U7DevBotUiAppDef, [
      receptionCodes({ polisId, logger }),
      projectsCodes({ polisId, clock, logger }),
    ]);
    const views = AppChatViews.of(U7DevBotUiAppDef, [
      receptionChatViews,
      projectsChatViews,
    ]);
    const messenger = new TelegramMessenger({ api, logger });
    const logged = new LoggedUiObserver(logger);
    const observer: UiObserver = {
      record: (entry) => {
        logged.record(entry);
        spec.observer?.record(entry);
      },
    };
    this.guests = new GuestReply({
      server,
      codes,
      views,
      messenger,
      observer,
      place: PLACE,
    });
    this.conversations = new Conversations({
      app: U7DevBotUiAppDef,
      codes,
      server,
      views,
      observer,
      messenger,
      store: new MemoryConversationStore(),
      logger,
      people: async (sender) => this.known.get(sender),
      // Бот первым не пишет: уведомлений в приложении нет.
      peers: async () => undefined,
      callers: app.callers,
      places: { place: async () => PLACE },
      texts: BOT_TEXTS,
      start: new TelegramEntryTable(ENTRY_POINTS).start(),
      ...spec.ids,
    });
    this.updates = new TelegramUpdates({
      conversations: this.conversations,
      messenger,
      logger,
      entryPoints: ENTRY_POINTS,
      bot,
    });
    this.menu = new TelegramMenu({
      api,
      logger,
      app: U7DevBotUiAppDef,
      entryPoints: ENTRY_POINTS,
    });
  }

  /** Публикует меню команд. */
  async start(): Promise<void> {
    await this.menu.publish();
  }

  /** Один апдейт Telegram; не бросает (ERR-01): сбой — запись без данных. */
  async receive(update: unknown): Promise<void> {
    try {
      const personal = personalUpdate(update);
      if (personal !== undefined && !(await this.meet(personal))) return;
      await this.updates.receive(update);
    } catch (error) {
      this.failed('сбой приёма апдейта', error);
    }
  }

  /** Разрешается, когда беседы обработали всё принятое. */
  async settled(): Promise<void> {
    await this.conversations.settled();
  }

  async close(): Promise<void> {
    await this.conversations.close();
  }

  /** Узнаёт человека, незнакомого записывает; не вышло — отвечает как гостю. */
  private async meet(personal: PersonalUpdate): Promise<boolean> {
    const trace = Trace.fromRequest({
      requestId: this.requestIds(),
      channel: { name: U7DevBotUiAppDef.channel },
    });
    const uuid = await this.recognize(personal, trace);
    if (uuid === undefined) {
      await this.guests.send(personal, trace);
      return false;
    }
    this.known.set(String(personal.sender.telegramId), uuid);
    return true;
  }

  private async recognize(
    { sender }: PersonalUpdate,
    trace: Trace,
  ): Promise<string | undefined> {
    try {
      const { visitors } = this.app;
      const found = await visitors.byTelegram(sender, trace, {
        register: true,
      });
      if (found.ok) return found.value.user?.uuid;
      this.app.context.logger.warn(SOURCE, 'open-users молчит', {
        code: found.error.code,
      });
    } catch (error) {
      // Поломка договора с open-users — не повод молчать человеку.
      this.failed('open-users не узнал человека', error);
    }
    return undefined;
  }

  private failed(message: string, error: unknown): void {
    this.app.context.logger.error(SOURCE, message, errorTrace(error));
  }
}
