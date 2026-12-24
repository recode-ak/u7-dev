import type { AppEnv } from '@u7-dev/assembly';

/** Окружение бота: приложение, токен и какая компания наша. */
export type BotEnvValue = {
  readonly app: AppEnv;
  readonly token: string;
  /** Uuid нашей компании в open-polis. */
  readonly polisId: string;
  /** Uuid того, кто написал приглашение руководителя. */
  readonly invitationAuthorId: string;
  /** Телефон автора приглашения для страницы «Руководитель»; нет — строки нет. */
  readonly invitationPhone?: string | undefined;
};
