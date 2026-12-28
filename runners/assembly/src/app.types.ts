import type { AppUser } from '@u7-dev/kernel';
import type { PersonCaller, Result } from 'dmg-core';
import type {
  AppMode,
  Clock,
  DelegationClaim,
  DelegationDenied,
  EventBus,
  Feed,
  Logger,
  Trace,
} from 'dmg-core/app';
import type { OpenPolisSource } from 'open-polis/connect';
import type { UsersSource, UsersUnavailable } from 'open-users/connect';

/**
 * Окружение приложения (D-50) — простые данные: раннер собирает их из
 * окружения процесса, приложение само окружение не читает (ARC-09).
 */
export type AppEnv = {
  readonly mode: AppMode;
  /** Каталог данных: лог операций — `oplog/`, хранилища модулей — рядом. */
  readonly dataDir: string;
  /** Откуда люди: сервис с копией на сбой или список в памяти. */
  readonly users: UsersSource;
  /** Откуда компании: сервис open-polis или примеры в памяти. */
  readonly openPolis: OpenPolisSource;
  /** Наша компания в open-polis: о ней задания; нет — им нечего делать. */
  readonly companyId?: string;
  /** Адрес шины событий; нет — о задачах узнаём только из сверки по расписанию. */
  readonly feedUrl?: string;
};

/**
 * Подмена портов контекста — для тестов и встраивания. Не задан — боевой:
 * `InProcEventBus`, `ConsoleLogger`, `systemClock`, `HttpFeed`.
 */
export type AppPorts = {
  readonly bus?: EventBus;
  readonly logger?: Logger;
  readonly clock?: Clock;
  /** Шина событий соседей; не задана — по `feedUrl`. */
  readonly feed?: Feed;
};

/**
 * Резолвер `Caller` (D-89): идентичность из транспорта → человек на входе;
 * `trace` — для вопроса сервису людей. Сервис молчит и человека нет в копии —
 * `SERVICE_UNAVAILABLE`, а не гость. Заявка `claim`: отказ —
 * `DELEGATION_DENIED` в `Result`, тихого входа «как сам себе» нет.
 */
export type CallerResolver = {
  resolve(
    uuid: string | undefined,
    trace: Trace,
    claim?: DelegationClaim,
  ): Promise<
    Result<PersonCaller<AppUser>, DelegationDenied | UsersUnavailable>
  >;
};
