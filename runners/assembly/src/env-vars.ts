import { join } from 'node:path';
import type { AppMode } from 'dmg-core/app';
import type { UsersSource } from 'open-users/connect';
import type { AppEnv } from './app.types';
import type { EnvVars, RunnerName } from './env-vars.types';

const MODES: readonly AppMode[] = ['test', 'development', 'production'];

/**
 * Переменные, общие для раннеров, → `AppEnv` (ARC-09: окружение процесса
 * читает только точка входа и передаёт сюда словарём): `APP_MODE` (по
 * умолчанию `development`), `APP_DATA_DIR` (обязателен), `USERS_URL` — адрес
 * сервиса людей (обязателен в `production`; нет — люди из файла каталога
 * данных). Негодное значение — исключение (ошибка конфигурации, ERR-01).
 */
export class AppEnvVars {
  constructor(
    private readonly vars: EnvVars,
    private readonly runner: RunnerName,
  ) {}

  toAppEnv(): AppEnv {
    const mode = this.mode();
    const dataDir = this.dataDir();
    return { mode, dataDir, users: this.users(mode, dataDir) };
  }

  /** Адрес проверен здесь: иначе упала бы сборка, мимо кода ошибки окружения. */
  private users(mode: AppMode, dataDir: string): UsersSource {
    const url = this.vars.USERS_URL;
    if (url === undefined || url === '') {
      if (mode === 'production') {
        throw new Error('USERS_URL: в production нужен адрес сервиса людей');
      }
      return { people: [], file: join(dataDir, `users-${this.runner}.json`) };
    }
    const protocol = URL.canParse(url) ? new URL(url).protocol : undefined;
    if (protocol !== 'http:' && protocol !== 'https:') {
      throw new Error('USERS_URL: ожидается адрес http:// или https://');
    }
    // Сервис спрашивают всегда, копия отвечает только на сбой.
    const copy = join(dataDir, `users-copy-${this.runner}.json`);
    return { url, app: 'u7-dev', copy, copyMaxAge: 0 };
  }

  private dataDir(): string {
    const raw = this.vars.APP_DATA_DIR;
    if (raw === undefined || raw === '') {
      throw new Error('APP_DATA_DIR: не задан каталог данных');
    }
    return raw;
  }

  private mode(): AppMode {
    const raw = this.vars.APP_MODE;
    if (raw === undefined || raw === '') return 'development';
    const mode = MODES.find((m) => m === raw);
    if (mode === undefined) {
      throw new Error(`APP_MODE: «${raw}» — ожидается ${MODES.join(' | ')}`);
    }
    return mode;
  }
}
