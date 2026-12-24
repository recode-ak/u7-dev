import { AppEnvVars, type EnvVars } from '@u7-dev/assembly';
import type { BotEnvValue } from './bot-env.types';

/** Токен Bot API: номер бота и секрет; прочее в адрес запроса не пускаем. */
const TOKEN = /^\d+:[\w-]+$/;

/** Международный номер без пробелов: Telegram сам делает его нажимаемым. */
const PHONE = /^\+\d{11,15}$/;

/**
 * Окружение бота (ARC-09: словарь передаёт точка входа): общие переменные
 * раннеров, `BOT_TOKEN` (обязателен) и `INVITATION_PHONE`. Негодное значение — исключение с именем
 * переменной и без самого значения.
 */
export class BotEnv {
  constructor(private readonly vars: EnvVars) {}

  read(): BotEnvValue {
    const vars = new AppEnvVars(this.vars, 'bot');
    const app = vars.toAppEnv();
    const polisId = vars.polisId();
    const invitationAuthorId = vars.invitationAuthorId();
    const token = this.token();
    const invitationPhone = this.phone();
    return { app, token, polisId, invitationAuthorId, invitationPhone };
  }

  private token(): string {
    const raw = this.vars.BOT_TOKEN;
    if (raw === undefined || raw === '') {
      throw new Error('BOT_TOKEN: не задан токен бота');
    }
    if (!TOKEN.test(raw)) throw new Error('BOT_TOKEN: не похож на токен бота');
    return raw;
  }

  private phone(): string | undefined {
    const raw = this.vars.INVITATION_PHONE;
    if (raw === undefined || raw === '') return undefined;
    if (!PHONE.test(raw)) {
      throw new Error(
        'INVITATION_PHONE: ожидается номер вида «плюс и цифры», без пробелов',
      );
    }
    return raw;
  }
}
