import { AppEnvVars, type EnvVars } from '@u7-dev/assembly';
import type { BotEnvValue } from './bot-env.types';

/** Токен Bot API: номер бота и секрет; прочее в адрес запроса не пускаем. */
const TOKEN = /^\d+:[\w-]+$/;

/**
 * Окружение бота (ARC-09: словарь передаёт точка входа): общие переменные
 * раннеров и `BOT_TOKEN` (обязателен). Негодное значение — исключение с именем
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
    return { app, token, polisId, invitationAuthorId };
  }

  private token(): string {
    const raw = this.vars.BOT_TOKEN;
    if (raw === undefined || raw === '') {
      throw new Error('BOT_TOKEN: не задан токен бота');
    }
    if (!TOKEN.test(raw)) throw new Error('BOT_TOKEN: не похож на токен бота');
    return raw;
  }
}
