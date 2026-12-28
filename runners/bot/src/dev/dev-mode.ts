import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { App, AppEnv, EnvVars } from '@u7-dev/assembly';
import { ProjectsModuleDef } from '@u7-dev/domain/projects/contract';
import type { Logger } from 'dmg-core/app';
import type { BotApi } from 'dmg-ui/tg-bot';
import { DevPersonas } from 'dmg-ui/tg-bot/dev';
import { person } from 'open-users/connect';
import * as v from 'valibot';
import type { BotEnvValue } from '../bot-env.types';
import type { UpdateTarget } from '../telegram/telegram-polling.types';
import { DevGoals } from './dev-goals';
import type { BotDevMode } from './dev-mode.types';
import { PERSONS } from './dev-persons.const';
import { BAKERY, devGoals, devProjects } from './dev-projects';

/** От апдейта нужен только отправитель; остальное идёт дальше как есть. */
const Sent = v.looseObject({ from: v.looseObject({ id: v.number() }) });
const Update = v.looseObject({
  message: v.optional(Sent),
  callback_query: v.optional(Sent),
});

/** Выдуман: настоящих uuid людей в коде нет. */
const NURLAN = '5b0f6f0e-3a55-4c0e-9d53-0f0f8f1f7002';
/** С цифры ник не начинается: заведомо ничей. */
const NICK = '0_nurbolat';

/**
 * Dev-режим тестового бота: один аккаунт (`BOT_DEV_ACCOUNT`) играет людей
 * кейса. Люди и компания — в памяти, данные — в новом
 * временном каталоге: каждый запуск с чистого листа, тексты — начальные, как в
 * день выпуска. `BOT_DEV_NICK` — ник руководителя; без него — ничей.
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
    const dataDir = mkdtempSync(join(tmpdir(), 'u7-bot-dev-'));
    return {
      ...env,
      app: {
        ...env.app,
        dataDir,
        users: {
          people: [
            person({
              uuid: leader,
              name: nurbolat.name,
              telegramId: nurbolat.telegram,
              nick: this.nick(),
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

  async seed({ api }: App): Promise<void> {
    const goals = new DevGoals(
      (command, caller, trace) =>
        api.dispatch(ProjectsModuleDef, command, caller, trace),
      NURLAN,
    );
    await goals.add(BAKERY, devGoals(Date.now()));
  }

  wrap(api: BotApi): BotApi {
    return this.personas.wrap(api);
  }

  target(node: UpdateTarget, port: BotApi): UpdateTarget {
    return {
      receive: async (update) => {
        const inbound = await this.personas.receive(update);
        if (inbound.kind === 'update') {
          return node.receive(this.withNick(inbound.update));
        }
        if (inbound.kind === 'ignored') return;
        await port.sendMessage(inbound.reply).catch(() => {
          this.logger.error('DevMode', 'ответ dev-команды не отправлен');
        });
      },
    };
  }

  private nick(): string {
    return this.vars.BOT_DEV_NICK || NICK;
  }

  /** Ника у персоны нет, и обращение Нурболата стёрло бы его со страниц. */
  private withNick(update: unknown): unknown {
    const named = (sent: v.InferOutput<typeof Sent>) =>
      sent.from.id === PERSONS.nurbolat.telegram
        ? { ...sent, from: { ...sent.from, username: this.nick() } }
        : sent;
    if (!v.is(Update, update)) return update;
    const { message, callback_query: press } = update;
    return {
      ...update,
      ...(message === undefined ? {} : { message: named(message) }),
      ...(press === undefined ? {} : { callback_query: named(press) }),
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
      ...source,
      companies: source.companies.map((one) => ({ ...one, members: [member] })),
      projects: source.companies.flatMap(({ polisId }) =>
        devProjects({ polisId, leader, member: NURLAN }, Date.now()),
      ),
    };
  }
}
