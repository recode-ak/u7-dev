import { PolisModuleDef } from '@u7-dev/domain/polis/contract';
import type { Identified } from 'dmg-core';
import { ApiApp, CommandEndpoint } from 'dmg-core/app';
import { testAppContext } from 'dmg-core/testing';
import { type CompaniesSource, polis } from 'open-polis/connect';

/**
 * open-polis за настоящим HTTP на 127.0.0.1: модуль пакета за входом ядра.
 * Компании и состояние тест меняет посреди пути.
 */
export class PolisService {
  /** `silent` — отвечает 503, `hung` — не отвечает вовсе. */
  state: 'alive' | 'silent' | 'hung' = 'alive';
  private entry: CommandEndpoint;
  private readonly server: ReturnType<typeof Bun.serve>;

  constructor(companies: CompaniesSource['companies']) {
    this.entry = PolisService.entryOf(companies);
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
  replace(companies: CompaniesSource['companies']): void {
    this.entry = PolisService.entryOf(companies);
  }

  stop(): Promise<void> {
    return this.server.stop(true);
  }

  private answer(request: Request): Response | Promise<Response> {
    if (this.state === 'silent') return new Response('', { status: 503 });
    if (this.state === 'hung') return new Promise(() => {});
    return this.entry.handle(request);
  }

  private static entryOf(companies: CompaniesSource['companies']) {
    const { app } = testAppContext();
    const api = new ApiApp<Identified>(app, [polis({ companies })]);
    return new CommandEndpoint(api, [PolisModuleDef], app.logger);
  }
}
