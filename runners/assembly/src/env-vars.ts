import { join } from 'node:path';
import { OUR_APP } from '@u7-dev/domain/company/contract';
import { F } from 'dmg-core';
import type { AppMode } from 'dmg-core/app';
import type { OpenPolisSource } from 'open-polis/connect';
import type { UsersSource } from 'open-users/connect';
import * as v from 'valibot';
import type { AppEnv } from './app.types';
import { devCompany } from './dev-company';
import type { EnvVars, RunnerName } from './env-vars.types';

const PolisId = F.uuid('компании');

const MODES: readonly AppMode[] = ['test', 'development', 'production'];

/**
 * Переменные, общие для раннеров, → `AppEnv` (ARC-09: окружение процесса
 * читает только точка входа и передаёт сюда словарём): `APP_MODE` (по
 * умолчанию `development`), `APP_DATA_DIR` (обязателен), `USERS_URL` — адрес
 * сервиса людей (обязателен в `production`; нет — люди из файла каталога
 * данных), `POLIS_URL` — адрес open-polis (обязателен в `production`; нет —
 * компания для разработки), `POLIS_ID` — какая компания наша, `FEED_URL` —
 * адрес шины событий (нет — бот работает без них). Негодное
 * значение — исключение (ошибка конфигурации, ERR-01).
 */
export class AppEnvVars {
  constructor(
    private readonly vars: EnvVars,
    private readonly runner: RunnerName,
  ) {}

  toAppEnv(): AppEnv {
    const mode = this.mode();
    const dataDir = this.dataDir();
    const users = this.users(mode, dataDir);
    const feedUrl = this.address('FEED_URL');
    return {
      mode,
      dataDir,
      users,
      openPolis: this.openPolis(mode),
      ...(feedUrl === undefined ? {} : { feedUrl }),
    };
  }

  /**
   * Uuid нашей компании в open-polis. С адресом сервиса обязателен: выдуманного
   * uuid примера сервис не знает. Нужен тому, кто показывает компанию.
   */
  polisId(): string {
    const id = this.optional('POLIS_ID');
    if (id === undefined) {
      if (this.optional('POLIS_URL') === undefined) return devCompany().polisId;
      throw new Error('POLIS_ID: не задан uuid компании');
    }
    const parsed = v.safeParse(PolisId, id);
    if (!parsed.success) throw new Error('POLIS_ID: ожидается uuid компании');
    return parsed.output;
  }

  private users(mode: AppMode, dataDir: string): UsersSource {
    const url = this.url('USERS_URL', mode, 'сервиса людей');
    if (url === undefined) {
      return { people: [], file: join(dataDir, `users-${this.runner}.json`) };
    }
    // Сервис спрашивают всегда, копия отвечает только на сбой.
    const copy = join(dataDir, `users-copy-${this.runner}.json`);
    return { url, app: OUR_APP, copy, copyMaxAge: 0 };
  }

  private openPolis(mode: AppMode): OpenPolisSource {
    const url = this.url('POLIS_URL', mode, 'сервиса компаний');
    return url === undefined
      ? { companies: [devCompany(this.polisId())], app: OUR_APP }
      : { url, app: OUR_APP };
  }

  /** Адрес сервиса; нет — `undefined`, а в `production` отказ. */
  private url(name: string, mode: AppMode, whose: string): string | undefined {
    const url = this.address(name);
    if (url === undefined && mode === 'production') {
      throw new Error(`${name}: в production нужен адрес ${whose}`);
    }
    return url;
  }

  /** Проверен здесь: иначе упала бы сборка, мимо кода ошибки окружения. */
  private address(name: string): string | undefined {
    const url = this.optional(name);
    if (url === undefined) return undefined;
    const protocol = URL.canParse(url) ? new URL(url).protocol : undefined;
    if (protocol !== 'http:' && protocol !== 'https:') {
      throw new Error(`${name}: ожидается адрес http:// или https://`);
    }
    return url;
  }

  private dataDir(): string {
    const raw = this.optional('APP_DATA_DIR');
    if (raw === undefined) {
      throw new Error('APP_DATA_DIR: не задан каталог данных');
    }
    return raw;
  }

  private mode(): AppMode {
    const raw = this.optional('APP_MODE');
    if (raw === undefined) return 'development';
    const mode = MODES.find((m) => m === raw);
    if (mode === undefined) {
      throw new Error(`APP_MODE: ожидается ${MODES.join(' | ')}`);
    }
    return mode;
  }

  /** Пустая переменная — то же, что незаданная. */
  private optional(name: string): string | undefined {
    return this.vars[name] || undefined;
  }
}
