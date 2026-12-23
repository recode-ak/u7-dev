/** Куда и сколько ждать; без них — Telegram и 30 секунд. Меняет их тест. */
export type FetchBotApiOptions = {
  readonly root?: string;
  readonly timeout?: number;
};
