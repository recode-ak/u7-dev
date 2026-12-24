import { describe, expect, it } from 'bun:test';
import type { ViewOption } from 'dmg-ui/chat-ui';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { AboutCompanyView } from './about-company.view';

// Предела у слов компании нет, у Telegram — есть. Обычные тексты страницы —
// в reception-chat.views.test.ts.

const LEADER: ViewOption = {
  kind: 'action',
  name: 'leader',
  label: 'Руководитель',
};

// Класс набора пакет наружу не отдаёт: здесь то, чем представление пользуется.
const kit = {
  capabilities: TELEGRAM_CAPABILITIES,
  options: [LEADER],
  message: (text: unknown, options: unknown = [LEADER]) => ({
    kind: 'text',
    text,
    options,
  }),
};

describe('«О компании»: длинный текст', () => {
  it('идёт несколькими сообщениями, слова целы, кнопки у последнего', () => {
    const description = 'Делаем приложения для Уральска. '.repeat(100).trim();
    const voicePath = 'Сделай для компании дело. '.repeat(100).trim();
    const view = {
      data: {
        company: {
          name: 'u7-dev',
          description,
          voicePath,
          members: 1,
          names: [],
          more: 0,
        },
      },
    };

    const messages = [
      AboutCompanyView.render(view as never, kit as never),
    ].flat();
    const texts = messages.map((message) =>
      'text' in message ? message.text.map(({ text }) => text).join('') : '',
    );

    expect(texts.length).toBeGreaterThan(1);
    expect(Math.max(...texts.map((text) => text.length))).toBeLessThanOrEqual(
      TELEGRAM_CAPABILITIES.textWithOptions.max,
    );
    const words = (text: string) => text.split(/\s+/).filter(Boolean);
    expect(words(texts.join(' '))).toEqual(
      words(
        `u7-dev ${description} В компании 1 человек Как получить голос в общих решениях ${voicePath} Есть вопрос — напиши руководителю, он ответит сам.`,
      ),
    );
    expect(messages.map(({ options }) => options)).toEqual([
      ...messages.slice(1).map(() => []),
      [LEADER],
    ]);
  });
});
