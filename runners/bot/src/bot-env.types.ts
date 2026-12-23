import type { AppEnv } from '@u7-dev/assembly';

/** Окружение бота: приложение и токен. */
export type BotEnvValue = {
  readonly app: AppEnv;
  readonly token: string;
};
