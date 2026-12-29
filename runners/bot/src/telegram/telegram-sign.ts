import { errorTrace } from '../error-trace';
import type { TelegramSignSpec } from './telegram-sign.types';

const SOURCE = 'TelegramSign';
/** Имя процесса под pm2 — им server-ops называет бота в тревоге. */
const SERVICE = 'u7-dev-bot';
/** Чаще писать незачем: сервер смотрит раз в 5 минут. */
const EVERY = 60_000;
/** Возраст, после которого сервер поднимет тревогу, минуты. */
const MAX_AGE = 5;

/**
 * Признак связи с Telegram: порта у бота нет, а без связи он остаётся `online`
 * и молчит. Файл хранит время последнего ответа, возраст проверяет server-ops;
 * вид файла — его статус-контракт служб, версия 1. Сбой записи боту не мешает.
 */
export class TelegramSign {
  private marked: number | undefined;
  private writing: Promise<void> = Promise.resolve();

  constructor(private readonly spec: TelegramSignSpec) {}

  /** Telegram только что ответил на опрос. */
  mark(): void {
    const now = this.spec.clock();
    // По модулю: часы могли уйти и назад.
    if (this.marked !== undefined && Math.abs(now - this.marked) < EVERY) {
      return;
    }
    this.marked = now;
    this.writing = this.writing.then(() => this.write(now));
  }

  /** Разрешается, когда начатая запись закончена. */
  settled(): Promise<void> {
    return this.writing;
  }

  private async write(now: number): Promise<void> {
    const { file, logger } = this.spec;
    try {
      await file.write({
        contract_version: 1,
        service: SERVICE,
        ts: new Date(now).toISOString(),
        level: 'ok',
        short: 'Telegram отвечает',
        max_age_min: MAX_AGE,
      });
    } catch (error) {
      logger.warn(SOURCE, 'файл состояния не записан', errorTrace(error));
    }
  }
}
