import type {
  AnswerCallbackQueryParams,
  ApproveChatJoinRequestParams,
  BanChatMemberParams,
  BotApi,
  BotApiResult,
  CreateForumTopicParams,
  DeclineChatJoinRequestParams,
  DeleteForumTopicParams,
  DeleteMessageParams,
  EditForumTopicParams,
  EditMessageReplyMarkupParams,
  EditMessageTextParams,
  SendMessageParams,
  SetMyCommandsParams,
  UnbanChatMemberParams,
} from 'dmg-ui/tg-bot';
import * as v from 'valibot';
import type { FetchBotApiOptions } from './fetch-bot-api.types';

const ROOT = 'https://api.telegram.org';
const TIMEOUT = 30_000;

/** Ответ Bot API; лишние поля отбрасываются. */
const Reply = v.variant('ok', [
  v.object({ ok: v.literal(true), result: v.unknown() }),
  v.object({
    ok: v.literal(false),
    error_code: v.number(),
    description: v.string(),
    parameters: v.optional(
      v.object({
        retry_after: v.optional(v.number()),
        migrate_to_chat_id: v.optional(v.number()),
      }),
    ),
  }),
]);

/**
 * Порт Bot API на `fetch`, без библиотеки. Отказ Telegram — значение; сбой
 * сети, срока или формы ответа — бросок с постоянным текстом и без причины: в
 * ней бывает адрес, а в адресе — токен.
 */
export class FetchBotApi implements BotApi {
  private readonly base: string;
  private readonly timeout: number;

  constructor(token: string, options: FetchBotApiOptions = {}) {
    this.base = `${options.root ?? ROOT}/bot${token}`;
    this.timeout = options.timeout ?? TIMEOUT;
  }

  sendMessage(params: SendMessageParams) {
    return this.call('sendMessage', params);
  }

  editMessageText(params: EditMessageTextParams) {
    return this.call('editMessageText', params);
  }

  editMessageReplyMarkup(params: EditMessageReplyMarkupParams) {
    return this.call('editMessageReplyMarkup', params);
  }

  answerCallbackQuery(params: AnswerCallbackQueryParams) {
    return this.call('answerCallbackQuery', params);
  }

  setMyCommands(params: SetMyCommandsParams) {
    return this.call('setMyCommands', params);
  }

  banChatMember(params: BanChatMemberParams) {
    return this.call('banChatMember', params);
  }

  unbanChatMember(params: UnbanChatMemberParams) {
    return this.call('unbanChatMember', params);
  }

  approveChatJoinRequest(params: ApproveChatJoinRequestParams) {
    return this.call('approveChatJoinRequest', params);
  }

  declineChatJoinRequest(params: DeclineChatJoinRequestParams) {
    return this.call('declineChatJoinRequest', params);
  }

  createForumTopic(params: CreateForumTopicParams) {
    return this.call('createForumTopic', params);
  }

  editForumTopic(params: EditForumTopicParams) {
    return this.call('editForumTopic', params);
  }

  deleteForumTopic(params: DeleteForumTopicParams) {
    return this.call('deleteForumTopic', params);
  }

  deleteMessage(params: DeleteMessageParams) {
    return this.call('deleteMessage', params);
  }

  /**
   * Любой метод Bot API — ещё и для опроса; `hold` — сколько Telegram сам
   * держит ответ, `signal` — отмена вызывающим.
   */
  async call(
    method: string,
    params: object,
    { signal, hold = 0 }: { signal?: AbortSignal; hold?: number } = {},
  ): Promise<BotApiResult<unknown>> {
    const deadline = AbortSignal.timeout(this.timeout + hold);
    try {
      const response = await fetch(`${this.base}/${method}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(params),
        redirect: 'error',
        signal:
          signal === undefined ? deadline : AbortSignal.any([signal, deadline]),
      });
      return v.parse(Reply, await response.json());
    } catch {
      throw new Error('сбой транспорта Bot API');
    }
  }
}
