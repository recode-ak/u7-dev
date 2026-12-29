import type { Logger } from 'dmg-core/app';
import type { FetchBotApi } from './fetch-bot-api';

export type TelegramPollingSpec = {
  readonly api: FetchBotApi;
  readonly logger: Pick<Logger, 'warn' | 'error'>;
  /** Telegram ответил на запрос опроса: связь есть. */
  readonly answered?: () => void;
  /** Ожидание перед повтором; кончается и по `signal`. Подменяет тест. */
  readonly pause?: (ms: number, signal: AbortSignal) => Promise<void>;
  /** Срок последнего запроса при остановке, мс. Подменяет тест. */
  readonly farewell?: number;
};

/** Приёмник апдейтов — узел бота. */
export type UpdateTarget = {
  receive(update: unknown): Promise<void>;
};
