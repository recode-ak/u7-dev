import { join } from 'node:path';
import { CompanyJsonRepo, createCompanyModule } from '@u7-dev/be-company';
import { CompanyModuleDef, OUR_APP } from '@u7-dev/domain/company/contract';
import { ProjectNoticeEvents } from '@u7-dev/domain/projects/contract';
import type { UserView } from '@u7-dev/domain/user/contract';
import type { AppUser } from '@u7-dev/kernel';
import { Trace } from 'dmg-core';
import {
  ApiApp,
  type AppContext,
  ConsoleLogger,
  EventSubscriber,
  FeedReader,
  HttpFeed,
  InProcEventBus,
  InProcInbox,
  InProcJobScheduler,
  InProcOutbox,
  InProcReplayStore,
  type JobScheduler,
  JsonFile,
  JsonlOperationLog,
  type ModuleFactory,
  systemClock,
} from 'dmg-core/app';
import {
  history,
  labor,
  polis,
  polisEvents,
  projects,
  reports,
} from 'open-polis/connect';
import { users, Visitors } from 'open-users/connect';
import type { AppEnv, AppPorts, CallerResolver } from './app.types';
import { AppCallerResolver } from './app-caller-resolver';
import { StageSync } from './stage-sync';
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
  /**
   * События соседей; шины нет — `undefined`. Слушает тоже только бот, после
   * своих подписок.
   */
  readonly feeds: FeedReader | undefined;
  private readonly subscriber: EventSubscriber;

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
      reports(env.openPolis),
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
    const { feed = env.feedUrl && new HttpFeed({ url: env.feedUrl }) } = ports;
    this.feeds = feed
      ? new FeedReader({
          app: OUR_APP,
          api: this.api,
          context,
          feed,
          publishers: [
            {
              ...polisEvents,
              progress: new JsonFile(join(env.dataDir, 'feed', 'polis.json')),
              resync: () => this.syncStageTasks(),
            },
          ],
        })
      : undefined;
    this.subscriber = new EventSubscriber(context, 'App');
    this.visitors = new Visitors<AppUser>({
      api: this.api,
      logger: context.logger,
      subject: App.subject,
    });
    this.callers = new AppCallerResolver(this.visitors);
  }

  /** Подписывает реакции модулей и сверку задач; возвращает остановку. */
  start(): () => void {
    const unsubscribe = this.api.subscribe();
    const sync = new StageSync(async () => {
      const report = await this.syncStageTasks();
      return report.ok && report.value.failed === 0;
    });
    const { stageAwaits, stageBack, stagePassed, closed, acceptorChanged } =
      ProjectNoticeEvents;
    const offs = [
      stageAwaits,
      stageBack,
      stagePassed,
      closed,
      acceptorChanged,
    ].map((event) =>
      // Что изменилось, событие не решает: сверка прочтёт проекты заново.
      this.subscriber.on(event, () => sync.run()),
    );
    return () => {
      for (const off of offs) off();
      sync.stop();
      unsubscribe();
    };
  }

  /** Привести задачи о стадиях к тому, что ждёт в проектах. */
  private syncStageTasks() {
    const [job] = CompanyModuleDef.jobs;
    return this.api.runJob(CompanyModuleDef, job, Trace.forJob(job));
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
