import type { App } from '@u7-dev/assembly';
import type { UiObserver } from 'dmg-ui';
import type { BotApi } from 'dmg-ui/tg-bot';

/** Узел бота: приложение, порт Bot API и данные бота. */
export type BotNodeSpec = {
  readonly app: App;
  readonly api: BotApi;
  /** Номер бота из `getMe`. */
  readonly bot: number;
  /** Uuid нашей компании в open-polis. */
  readonly polisId: string;
  /** Uuid того, кто написал приглашение руководителя. */
  readonly invitationAuthorId: string;
  /** Телефон автора приглашения для страницы «Руководитель»; нет — строки нет. */
  readonly invitationPhone?: string | undefined;
  /** Наблюдатель сверх журнала. */
  readonly observer?: UiObserver;
  /** Счётчики вместо случайных id — у теста. */
  readonly ids?: {
    readonly requestIds: () => string;
    readonly epochs: () => string;
  };
};
