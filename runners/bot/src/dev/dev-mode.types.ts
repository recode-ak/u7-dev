import type { App } from '@u7-dev/assembly';
import type { BotApi } from 'dmg-ui/tg-bot';
import type { BotEnvValue } from '../bot-env.types';
import type { UpdateTarget } from '../telegram/telegram-polling.types';

/** Чем тестовый бот отличается от живого: люди, порт и приём апдейтов. */
export type BotDevMode = {
  /** Окружение с людьми и компанией кейса; `production` — исключение. */
  env(env: BotEnvValue): BotEnvValue;
  /** Учебные цели и задачи: их заводят командами, уже в собранном приложении. */
  seed(app: App): Promise<void>;
  /** Порт, который шлёт сообщения персонам в чат dev-аккаунта. */
  wrap(api: BotApi): BotApi;
  /** Приём: команды dev-режима — себе, прочее — узлу от лица персоны. */
  target(node: UpdateTarget, port: BotApi): UpdateTarget;
};
