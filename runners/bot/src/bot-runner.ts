import { join } from 'node:path';
import { App } from '@u7-dev/assembly';
import { ConsoleLogger, JsonFile, type Logger } from 'dmg-core/app';
import { BotEnv } from './bot-env';
import type { BotEnvValue } from './bot-env.types';
import { BotNode } from './bot-node';
import type { BotRunnerSpec } from './bot-runner.types';
import type { BotDevMode } from './dev/dev-mode.types';
import { errorTrace } from './error-trace';
import { FetchBotApi } from './telegram/fetch-bot-api';
import { TelegramPolling } from './telegram/telegram-polling';
import { TelegramRefusal } from './telegram/telegram-refusal';
import { TelegramSign } from './telegram/telegram-sign';
import { TelegramSilence } from './telegram/telegram-silence';

const SOURCE = 'BotRunner';

const EXIT_OK = 0;
const EXIT_FAILED = 1;
/** Негодное окружение — тот же код, что у CLI. */
const EXIT_CONFIG = 3;

const CONFLICT = 409;

/**
 * Процесс бота: окружение → приложение и узел → опрос до `stop` → код выхода.
 * Ожидаемые отказы — одной строкой без стека; токена в них нет.
 */
export class BotRunner {
  private readonly stopping = new AbortController();

  constructor(private readonly spec: BotRunnerSpec) {}

  async run(): Promise<number> {
    const logger = this.spec.logger ?? new ConsoleLogger();
    let env: BotEnvValue;
    let app: App;
    let dev: BotDevMode | undefined;
    try {
      env = new BotEnv(this.spec.vars).read();
      dev = this.spec.dev?.(this.spec.vars);
      if (dev !== undefined) env = dev.env(env);
      // До Telegram: негодный файл каталога данных — та же негодная настройка.
      app = new App(env.app, { logger });
    } catch (error) {
      this.spec.err(error instanceof Error ? error.message : String(error));
      return EXIT_CONFIG;
    }
    return this.serve(env, app, logger, dev);
  }

  /** Просит закончить: текущий апдейт дорабатывается, `run` возвращает 0. */
  stop(): void {
    this.stopping.abort();
  }

  private async serve(
    { token, polisId, app: { dataDir } }: BotEnvValue,
    app: App,
    logger: Logger,
    dev: BotDevMode | undefined,
  ) {
    const { root, out } = this.spec;
    const api = new FetchBotApi(token, root === undefined ? {} : { root });
    const sign = new TelegramSign({
      file: new JsonFile(join(dataDir, 'status.json')),
      clock: app.context.clock,
      logger,
    });
    const polling = new TelegramPolling({
      api,
      logger,
      answered: () => sign.mark(),
    });
    const { signal } = this.stopping;
    signal.addEventListener('abort', () => polling.stop(), { once: true });
    if (signal.aborted) polling.stop();
    let me: Awaited<ReturnType<TelegramPolling['identify']>>;
    try {
      me = await polling.identify();
    } catch (error) {
      return this.refused(error, logger);
    }
    const port = dev?.wrap(api) ?? api;
    const node = new BotNode({
      app,
      api: port,
      bot: me.id,
      polisId,
    });
    const unsubscribe = app.start();
    try {
      // Раньше сверки: о сданных целях она заведёт задачи сразу.
      await dev?.seed(app);
      app.jobs.start();
      await node.start();
      // Только теперь: сообщить о событии уже есть кому.
      app.feeds?.start();
      if (app.feeds === undefined) {
        logger.warn(
          SOURCE,
          'FEED_URL не задан: о новых задачах бот не напишет',
        );
      }
      out(`Готов: @${me.username}`);
      await polling.start(dev?.target(node, port) ?? node);
      await node.settled();
      return EXIT_OK;
    } catch (error) {
      return this.refused(error, logger);
    } finally {
      await app.feeds?.stop();
      await app.jobs.stop();
      await node.close();
      unsubscribe();
      // Последним: зависшая запись не должна держать остальное.
      await sign.settled();
    }
  }

  private refused(error: unknown, logger: Logger): number {
    const { err } = this.spec;
    if (error instanceof TelegramSilence) {
      if (this.stopping.signal.aborted) return EXIT_OK;
      err('Telegram не отвечает: проверьте сеть.');
      return EXIT_FAILED;
    }
    if (!(error instanceof TelegramRefusal)) {
      logger.error(SOURCE, 'бот остановился', errorTrace(error));
      err('Бот остановился из-за внутренней ошибки: подробности в журнале.');
      return EXIT_FAILED;
    }
    if (error.code === CONFLICT) {
      err(
        'На этом токене уже работает другой процесс бота (409): остановите его и запустите снова.',
      );
      return EXIT_FAILED;
    }
    if (error.code === 401 || error.code === 404) {
      err('BOT_TOKEN: Telegram не принимает токен бота');
      return EXIT_CONFIG;
    }
    err(`Telegram отказал боту: код ${error.code}.`);
    return EXIT_FAILED;
  }
}
