import { join } from 'node:path';
import { F } from 'dmg-core';
import type { AppMode } from 'dmg-core/app';
import type { OpenPolisSource } from 'open-polis/connect';
import type { UsersSource } from 'open-users/connect';
import * as v from 'valibot';
import type { AppEnv } from './app.types';
import { devCompany } from './dev-company';
import type { EnvVars, RunnerName } from './env-vars.types';

/** Имя приложения в журналах сервисов. */
const APP = 'u7-dev';

const PolisId = F.uuid('компании');
const PersonId = F.uuid('человека');

const MODES: readonly AppMode[] = ['test', 'development', 'production'];

/**
 * Переменные, общие для раннеров, → `AppEnv` (ARC-09: окружение процесса
 * читает только точка входа и передаёт сюда словарём): `APP_MODE` (по
 * умолчанию `development`), `APP_DATA_DIR` (обязателен), `USERS_URL` — адрес
 * сервиса людей (обязателен в `production`; нет — люди из файла каталога
 * данных), `POLIS_URL` — адрес open-polis (обязателен в `production`; нет —
 * компания для разработки), `POLIS_ID` — какая компания наша,
 * `INVITATION_AUTHOR_ID` — чьё приглашение руководителя. Негодное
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
    return { mode, dataDir, users, openPolis: this.openPolis(mode) };
  }

  /**
   * Uuid нашей компании в open-polis. С адресом сервиса обязателен: выдуманного
   * uuid примера сервис не знает. Нужен тому, кто показывает компанию.
   */
  polisId(): string {
    const dev = devCompany().polisId;
    return this.uuid('POLIS_ID', PolisId, 'компании', dev);
  }

  /**
   * Uuid того, кто написал приглашение руководителя: руководит другой —
   * приглашения не показываем. Обязателен там же, где `POLIS_ID`.
   */
  invitationAuthorId(): string {
    const dev = devCompany().leader.personId;
    return this.uuid(
      'INVITATION_AUTHOR_ID',
      PersonId,
      'автора приглашения',
      dev,
    );
  }

  /** Uuid из настройки; нет — `dev`, а с адресом open-polis отказ. */
  private uuid(
    name: string,
    schema: typeof PolisId,
    whose: string,
    dev: string,
  ): string {
    const id = this.optional(name);
    if (id === undefined) {
      if (this.optional('POLIS_URL') === undefined) return dev;
      throw new Error(`${name}: не задан uuid ${whose}`);
    }
    const parsed = v.safeParse(schema, id);
    if (!parsed.success) throw new Error(`${name}: ожидается uuid ${whose}`);
    return parsed.output;
  }

  private users(mode: AppMode, dataDir: string): UsersSource {
    const url = this.url('USERS_URL', mode, 'сервиса людей');
    if (url === undefined) {
      return { people: [], file: join(dataDir, `users-${this.runner}.json`) };
    }
    // Сервис спрашивают всегда, копия отвечает только на сбой.
    const copy = join(dataDir, `users-copy-${this.runner}.json`);
    return { url, app: APP, copy, copyMaxAge: 0 };
  }

  private openPolis(mode: AppMode): OpenPolisSource {
    const url = this.url('POLIS_URL', mode, 'сервиса компаний');
    return url === undefined
      ? { companies: [devCompany(this.polisId())] }
      : { url, app: APP };
  }

  /**
   * Адрес сервиса; нет — `undefined`, а в `production` отказ. Проверен здесь:
   * иначе упала бы сборка, мимо кода ошибки окружения.
   */
  private url(name: string, mode: AppMode, whose: string): string | undefined {
    const url = this.optional(name);
    if (url === undefined) {
      if (mode !== 'production') return undefined;
      throw new Error(`${name}: в production нужен адрес ${whose}`);
    }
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
