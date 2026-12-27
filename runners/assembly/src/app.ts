import { join } from 'node:path';
import { CompanyJsonRepo, createCompanyModule } from '@u7-dev/be-company';
import { CompanyModuleDef } from '@u7-dev/domain/company/contract';
import type { UserView } from '@u7-dev/domain/user/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  ApiApp,
  type AppContext,
  ConsoleLogger,
  InProcEventBus,
  InProcInbox,
  InProcJobScheduler,
  InProcOutbox,
  InProcReplayStore,
  type JobScheduler,
  JsonlOperationLog,
  type ModuleFactory,
  systemClock,
} from 'dmg-core/app';
import { history, labor, polis, projects } from 'open-polis/connect';
import { users, Visitors } from 'open-users/connect';
import type { AppEnv, AppPorts, CallerResolver } from './app.types';
import { AppCallerResolver } from './app-caller-resolver';
// gen:imports

/**
 * Приложение — корень сборки (D-50): по окружению строит контекст и модули
 * (раскладку фасадов по `dependsOn` делает `ApiApp`), отдаёт клиент `api`
 * и резолвер `callers`, каналу — ещё `visitors` и `context`. Раннер передаёт
 * окружение, строит `Trace` и вызывает `start()`.
 */
export class App {
  readonly api: ApiApp<AppUser>;
  readonly callers: CallerResolver;
  /** Кто пришёл из канала: узнать и, если просят, записать в open-users. */
  readonly visitors: Visitors<AppUser>;
  /** Общее с каналом раннера: шина, журнал и часы. */
  readonly context: Pick<AppContext, 'bus' | 'logger' | 'clock'>;
  /** Задания по расписанию: заводит один процесс — бот, не CLI. */
  readonly jobs: JobScheduler;

  constructor(env: AppEnv, ports: AppPorts = {}) {
    const context = App.context(env, ports);
    // Фабрики модулей — из входа пакета реализации @u7-dev/be-<m> (backend/<m>/src/index.ts)
    // с замыканием на репозитории. Вставляет `dmg-core gen module`
    // (Def — и в состав `AppDef`, `gen.appDef`), репозитории — `gen aggregate`.
    const modules: ModuleFactory<AppUser>[] = [
      users(env.users),
      polis(env.openPolis),
      projects(env.openPolis),
      labor(env.openPolis),
      history(env.openPolis),
      {
        def: CompanyModuleDef,
        create: (deps) =>
          createCompanyModule({
            ...deps,
            companyRepo: CompanyJsonRepo.opened(
              join(env.dataDir, 'company.company.json'),
            ),
            companyId: env.companyId,
            // gen:repos:company
          }),
      },
      // gen:modules
    ];
    this.api = new ApiApp(context, modules);
    const { bus, logger, clock } = context;
    this.context = { bus, logger, clock };
    this.jobs = new InProcJobScheduler({
      api: this.api,
      modules: [CompanyModuleDef],
      clock,
      logger,
    });
    this.visitors = new Visitors<AppUser>({
      api: this.api,
      logger: context.logger,
      subject: App.subject,
    });
    this.callers = new AppCallerResolver(this.visitors);
  }

  /** Подписывает реакции всех модулей; возвращает остановку. */
  start(): () => void {
    return this.api.subscribe();
  }

  /**
   * Человек open-users → субъект приложения. Имя-заглушка сервиса
   * (`nameSource: 'default'`) — не имя: у субъекта его нет. Ролей пока нет.
   */
  private static subject(user: UserView): AppUser {
    const { uuid, name, nameSource } = user;
    return {
      uuid,
      ...(nameSource === 'default' ? {} : { name }),
      hasRole: () => false,
    };
  }

  private static context(env: AppEnv, ports: AppPorts): AppContext {
    const logger = ports.logger ?? new ConsoleLogger();
    const bus = ports.bus ?? new InProcEventBus(logger);
    const clock = ports.clock ?? systemClock;
    return {
      bus,
      outbox: new InProcOutbox(bus),
      inbox: new InProcInbox(),
      replay: new InProcReplayStore({ clock }),
      clock,
      logger,
      mode: env.mode,
      oplog: new JsonlOperationLog(join(env.dataDir, 'oplog')),
    };
  }
}
