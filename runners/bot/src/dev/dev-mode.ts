import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AppEnv, EnvVars } from '@u7-dev/assembly';
import type { Logger } from 'dmg-core/app';
import type { BotApi } from 'dmg-ui/tg-bot';
import { DevPersonas } from 'dmg-ui/tg-bot/dev';
import { person } from 'open-users/connect';
import type { BotEnvValue } from '../bot-env.types';
import type { UpdateTarget } from '../telegram/telegram-polling.types';
import type { BotDevMode } from './dev-mode.types';
import { PERSONS } from './dev-persons.const';
import { devProjects } from './dev-projects';

/** Выдуман: настоящих uuid людей в коде нет. */
const NURLAN = '5b0f6f0e-3a55-4c0e-9d53-0f0f8f1f7002';
/** С цифры ник не начинается: заведомо ничей. */
const NICK = '0_nurbolat';

/**
 * Dev-режим тестового бота: один аккаунт (`BOT_DEV_ACCOUNT`) играет людей
 * кейса. Люди и компания — в памяти, данные — в новом
 * временном каталоге: каждый запуск с чистого листа.
 * `BOT_DEV_NICK` — ник на странице «Руководитель», чтобы проверить переход.
 */
export class DevMode implements BotDevMode {
  private readonly personas: DevPersonas;

  constructor(
    private readonly vars: EnvVars,
    private readonly logger: Logger,
  ) {
    const dev = Number(vars.BOT_DEV_ACCOUNT);
    if (!Number.isSafeInteger(dev) || dev <= 0) {
      throw new Error('BOT_DEV_ACCOUNT: ожидается номер Telegram');
    }
    this.personas = new DevPersonas({ dev, persons: PERSONS, logger });
  }

  env(env: BotEnvValue): BotEnvValue {
    const { mode, openPolis } = env.app;
    if (mode === 'production' || 'url' in openPolis) {
      throw new Error('dev-режим — только для тестового бота без open-polis');
    }
    const { nurbolat, nurlan } = PERSONS;
    const leader = openPolis.companies[0]?.leader.personId;
    if (leader === undefined) throw new Error('dev-режим: компании нет');
    return {
      ...env,
      app: {
        ...env.app,
        dataDir: mkdtempSync(join(tmpdir(), 'u7-bot-dev-')),
        users: {
          people: [
            person({
              uuid: leader,
              name: nurbolat.name,
              telegramId: nurbolat.telegram,
              nick: this.vars.BOT_DEV_NICK || NICK,
            }),
            person({
              uuid: NURLAN,
              name: nurlan.name,
              telegramId: nurlan.telegram,
            }),
          ],
        },
        openPolis: DevMode.staged(openPolis, leader),
      },
    };
  }

  wrap(api: BotApi): BotApi {
    return this.personas.wrap(api);
  }

  target(node: UpdateTarget, port: BotApi): UpdateTarget {
    return {
      receive: async (update) => {
        const inbound = await this.personas.receive(update);
        if (inbound.kind === 'update') return node.receive(inbound.update);
        if (inbound.kind === 'ignored') return;
        await port.sendMessage(inbound.reply).catch(() => {
          this.logger.error('DevMode', 'ответ dev-команды не отправлен');
        });
      },
    };
  }

  /** Компания для разработки, где есть ещё и член, и учебные проекты. */
  private static staged(
    source: Extract<AppEnv['openPolis'], { companies: unknown }>,
    leader: string,
  ): AppEnv['openPolis'] {
    const member = {
      personId: NURLAN,
      name: PERSONS.nurlan.name,
      voice: false,
    };
    return {
      companies: source.companies.map((one) => ({ ...one, members: [member] })),
      projects: source.companies.flatMap(({ polisId }) =>
        devProjects({ polisId, leader, member: NURLAN }, Date.now()),
      ),
    };
  }
}
