import type { TelegramSender } from 'open-users/connect';
import * as v from 'valibot';

const From = v.object({
  id: v.pipe(v.number(), v.integer(), v.minValue(1)),
  is_bot: v.optional(v.boolean()),
  first_name: v.optional(v.string()),
  username: v.optional(v.string()),
});
const Chat = v.object({ id: v.number(), type: v.string() });
const Update = v.union([
  v.object({
    callback_query: v.object({
      id: v.string(),
      from: From,
      message: v.object({ chat: Chat }),
    }),
  }),
  v.object({ message: v.object({ from: From, chat: Chat }) }),
]);

/** Личное обращение человека; `press` — id нажатия, нет — сообщение. */
export type PersonalUpdate = {
  readonly sender: TelegramSender;
  readonly press?: string;
};

/**
 * Личное обращение из апдейта: личный чат, где пишет сам собеседник и он не
 * бот. Прочее (группа, чужое нажатие, не та форма) — `undefined`: таких не
 * узнаём и не записываем.
 */
export const personalUpdate = (update: unknown): PersonalUpdate | undefined => {
  const parsed = v.safeParse(Update, update);
  if (!parsed.success) return undefined;
  const { output } = parsed;
  const press = 'callback_query' in output ? output.callback_query : undefined;
  const { from, chat } =
    'callback_query' in output
      ? {
          from: output.callback_query.from,
          chat: output.callback_query.message.chat,
        }
      : output.message;
  if (chat.type !== 'private' || chat.id !== from.id || from.is_bot === true) {
    return undefined;
  }
  return {
    sender: {
      telegramId: from.id,
      name: from.first_name,
      nick: from.username,
    },
    ...(press === undefined ? {} : { press: press.id }),
  };
};
