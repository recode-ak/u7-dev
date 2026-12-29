import type { Clock, JsonFile, Logger } from 'dmg-core/app';

export type TelegramSignSpec = {
  readonly file: Pick<JsonFile, 'write'>;
  readonly clock: Clock;
  readonly logger: Pick<Logger, 'warn'>;
};
