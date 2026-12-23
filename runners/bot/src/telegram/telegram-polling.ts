import { setTimeout as sleep } from 'node:timers/promises';
import { TELEGRAM_ALLOWED_UPDATES } from 'dmg-ui/tg-bot';
import * as v from 'valibot';
import type {
  TelegramPollingSpec,
  UpdateTarget,
} from './telegram-polling.types';
import { TelegramRefusal } from './telegram-refusal';

const SOURCE = 'TelegramPolling';
/** Сколько Telegram держит пустой ответ, секунды. */
const HOLD = 25;
const RETRY = 3_000;

/** Повтор не поможет: токен не тот (401, 404) или опрос ведёт другой процесс (409). */
const FATAL = [401, 404, 409];

const Me = v.object({ id: v.number(), username: v.string() });
const Updates = v.array(v.looseObject({ update_id: v.number() }));

const pause = async (ms: number, signal: AbortSignal): Promise<void> => {
  // Отмена — штатный конец ожидания.
  await sleep(ms, undefined, { signal }).catch(() => {});
};

/**
 * Опрос `getUpdates`: апдейты — приёмнику по одному и по порядку. Порт наружу
 * не открывается: что апдейт от Telegram, держат токен и TLS. Сбой сети или
 * Telegram — повтор с того же места; отказ из `FATAL` — `TelegramRefusal`.
 */
export class TelegramPolling {
  private readonly stopping = new AbortController();
  private offset = 0;

  constructor(private readonly spec: TelegramPollingSpec) {}

  /** Номер и имя бота; `stop` обрывает ожидание. */
  async identify(): Promise<v.InferOutput<typeof Me>> {
    const res = await this.spec.api.call(
      'getMe',
      {},
      { signal: this.stopping.signal },
    );
    if (!res.ok) throw new TelegramRefusal(res.error_code);
    return v.parse(Me, res.result);
  }

  /** До `stop`: разрешается, когда принятое обработано. */
  async start(target: UpdateTarget): Promise<void> {
    const { signal } = this.stopping;
    // Висящий вебхук не даёт опрашивать.
    let ready = false;
    while (!signal.aborted) {
      const res = ready
        ? await this.ask('getUpdates', this.query(), HOLD * 1_000)
        : await this.ask('deleteWebhook', {}, 0);
      if (res === undefined) continue;
      if (ready) await this.feed(target, res.result);
      ready = true;
    }
  }

  /** Прекращает опрос; безопасно до `start` и повторно. */
  stop(): void {
    this.stopping.abort();
  }

  private query() {
    return {
      offset: this.offset,
      timeout: HOLD,
      allowed_updates: TELEGRAM_ALLOWED_UPDATES,
    };
  }

  /** Ответ Telegram; не вышло — пауза и `undefined`. */
  private async ask(
    method: string,
    params: object,
    hold: number,
  ): Promise<{ readonly result: unknown } | undefined> {
    const { api, logger } = this.spec;
    const { signal } = this.stopping;
    const wait = this.spec.pause ?? pause;
    try {
      const res = await api.call(method, params, { signal, hold });
      if (res.ok) return { result: res.result };
      if (FATAL.includes(res.error_code)) {
        throw new TelegramRefusal(res.error_code);
      }
      logger.warn(SOURCE, 'Telegram отказал, повторим', {
        method,
        code: res.error_code,
      });
      const after = res.parameters?.retry_after;
      await wait(after === undefined ? RETRY : after * 1_000, signal);
    } catch (error) {
      if (error instanceof TelegramRefusal) throw error;
      if (signal.aborted) return undefined;
      logger.warn(SOURCE, 'Telegram не ответил, повторим', { method });
      await wait(RETRY, signal);
    }
    return undefined;
  }

  private async feed(target: UpdateTarget, result: unknown): Promise<void> {
    for (const update of v.parse(Updates, result)) {
      this.offset = update.update_id + 1;
      try {
        await target.receive(update);
      } catch (error) {
        this.spec.logger.error(SOURCE, 'сбой обработки апдейта', {
          error: error instanceof Error ? error.name : typeof error,
        });
      }
    }
  }
}
