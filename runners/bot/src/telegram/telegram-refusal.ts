/** Telegram отказал так, что продолжать нельзя; `code` — его код ответа. */
export class TelegramRefusal extends Error {
  constructor(readonly code: number) {
    super(`Telegram отказал: ${code}`);
    this.name = 'TelegramRefusal';
  }
}
