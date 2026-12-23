/** Вызов, каким его увидел Telegram. */
export type FakeCall = {
  readonly method: string;
  readonly path: string;
  readonly body: Record<string, unknown>;
};

type Reply = Response | Promise<Response>;
type Responder = (call: FakeCall, signal: AbortSignal) => Reply;

/**
 * Поддельный Bot API на `127.0.0.1`: адаптер и опрос проверяются на проводе,
 * без внешней сети. Метод без ответчика — `{ ok: true, result: true }`.
 */
export class FakeBotApi {
  readonly calls: FakeCall[] = [];
  private readonly server: ReturnType<typeof Bun.serve>;

  constructor(
    private readonly responders: Readonly<Record<string, Responder>> = {},
  ) {
    this.server = Bun.serve({
      hostname: '127.0.0.1',
      port: 0,
      fetch: (request) => this.handle(request),
    });
  }

  get root(): string {
    return `http://127.0.0.1:${this.server.port}`;
  }

  static result(result: unknown): Response {
    return Response.json({ ok: true, result });
  }

  static refusal(code: number, description: string, extra = {}): Response {
    return Response.json(
      { ok: false, error_code: code, description, ...extra },
      { status: code },
    );
  }

  /** Долгий опрос: ответа нет, пока клиент не отменит запрос. */
  static hang(signal: AbortSignal): Promise<Response> {
    return new Promise((resolve) => {
      signal.addEventListener('abort', () => resolve(FakeBotApi.result([])), {
        once: true,
      });
    });
  }

  of(method: string): FakeCall[] {
    return this.calls.filter((call) => call.method === method);
  }

  stop(): Promise<void> {
    return this.server.stop(true);
  }

  /** Тело без признака JSON Telegram не прочтёт — и подделка тоже. */
  private async handle(request: Request): Promise<Response> {
    if (request.headers.get('content-type') !== 'application/json') {
      return FakeBotApi.refusal(400, 'Bad Request: message text is empty');
    }
    const path = new URL(request.url).pathname;
    const method = path.split('/').at(-1) ?? '';
    const call = {
      method,
      path,
      body: (await request.json()) as Record<string, unknown>,
    };
    this.calls.push(call);
    const responder = this.responders[method];
    return responder === undefined
      ? FakeBotApi.result(true)
      : responder(call, request.signal);
  }
}
