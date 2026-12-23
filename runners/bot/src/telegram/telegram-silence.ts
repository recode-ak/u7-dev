/**
 * Telegram не ответил как положено: сети нет, вышел срок или ответ не той
 * формы. Без причины: в ней бывает адрес, а в адресе — токен.
 */
export class TelegramSilence extends Error {
  constructor() {
    super('сбой транспорта Bot API');
    this.name = 'TelegramSilence';
  }
}
