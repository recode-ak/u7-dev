import { HistoryModuleDef } from '@u7-dev/domain/history/contract';
import { PolisModuleDef } from '@u7-dev/domain/polis/contract';
import { ProjectsModuleDef } from '@u7-dev/domain/projects/contract';
import { ReportsModuleDef } from '@u7-dev/domain/reports/contract';
import type { Identified } from 'dmg-core';
import { ApiApp, CommandEndpoint } from 'dmg-core/app';
import { testAppContext } from 'dmg-core/testing';
import {
  type CompaniesSource,
  history,
  polis,
  projects,
  reports,
} from 'open-polis/connect';
import * as v from 'valibot';

const Named = v.object({ uc: v.string(), input: v.unknown() });

/** Код отказа, появившегося в сервисе позже, чем собран бот. */
export const NEWER_CODE = 'PROJECT_ON_HOLD';

const NEWER = {
  ok: false,
  error: { code: NEWER_CODE, kind: 'conflict', payload: { words: 'личное' } },
};

/**
 * open-polis за настоящим HTTP на 127.0.0.1: модули пакета за входом ядра.
 * Компании и состояние тест меняет посреди пути.
 */
export class PolisService {
  /** `silent` — отвечает 503, `hung` — не отвечает вовсе. */
  state: 'alive' | 'silent' | 'hung' = 'alive';
  /**
   * Сбой одной операции, по имени: `refused` — 503 сразу, `lost` — исполнена,
   * но ответ не дошёл; `newer` — сервис новее бота: отказ, которого бот не знает.
   */
  readonly faults = new Map<string, 'refused' | 'lost' | 'newer'>();
  /** Ответ операции, которой нечего прочесть в памяти: итоги дня собирает сервис. */
  readonly answers = new Map<string, unknown>();
  /** То же, но ответ зависит от входа: у каждого места свои итоги. */
  readonly byInput = new Map<string, (input: unknown) => unknown>();
  private entry: CommandEndpoint;
  private readonly server: ReturnType<typeof Bun.serve>;

  constructor(
    companies: CompaniesSource['companies'],
    projects: CompaniesSource['projects'] = [],
  ) {
    this.entry = PolisService.entryOf({ companies, projects });
    this.server = Bun.serve({
      hostname: '127.0.0.1',
      port: 0,
      fetch: (request) => this.answer(request),
    });
  }

  get url(): string {
    return `http://127.0.0.1:${this.server.port}`;
  }

  /** В сервисе теперь другие данные. */
  replace(
    companies: CompaniesSource['companies'],
    projects: CompaniesSource['projects'] = [],
  ): void {
    this.entry = PolisService.entryOf({ companies, projects });
  }

  stop(): Promise<void> {
    return this.server.stop(true);
  }

  private async answer(request: Request): Promise<Response> {
    if (this.state === 'silent') return new Response('', { status: 503 });
    if (this.state === 'hung') return new Promise(() => {});
    const { uc, input } = v.parse(Named, await request.clone().json());
    const fault = this.faults.get(uc);
    if (fault === 'refused') return new Response('', { status: 503 });
    if (fault === 'newer') return Response.json(NEWER, { status: 409 });
    const asked = this.byInput.get(uc);
    if (asked !== undefined) {
      return Response.json({ ok: true, value: asked(input) });
    }
    if (this.answers.has(uc)) {
      return Response.json({ ok: true, value: this.answers.get(uc) });
    }
    const response = await this.entry.handle(request);
    return fault === 'lost' ? new Response('', { status: 503 }) : response;
  }

  private static entryOf(source: CompaniesSource) {
    // Время — как у бота: отчёт за день «из будущего» сервис не примет.
    const { app } = testAppContext({ at: Date.now() });
    // Своё имя источник берёт отсюда: заголовок запроса до него не доходит.
    const own = { ...source, app: 'u7-dev' };
    // Источник один на все модули: «Проекты» и «История» видят ту же компанию.
    const api = new ApiApp<Identified>(app, [
      polis(own),
      projects(own),
      reports(own),
      history(own),
    ]);
    const modules = [
      PolisModuleDef,
      ProjectsModuleDef,
      ReportsModuleDef,
      HistoryModuleDef,
    ];
    return new CommandEndpoint(api, modules, app.logger);
  }
}
