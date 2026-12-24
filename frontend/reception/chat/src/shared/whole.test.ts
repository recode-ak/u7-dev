import { describe, expect, it } from 'bun:test';
import type { ViewMessage, ViewOption } from 'dmg-ui/chat-ui';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { AboutCompanyView } from '../meet-company/about-company.view';
import { WelcomeView } from '../meet-company/welcome.view';

// Предела у слов компании нет, у Telegram — есть. Обычные тексты страниц — в
// reception-chat.views.test.ts.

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
} as never;

const DESCRIPTION = 'Делаем приложения для Уральска. '.repeat(150).trim();
const VOICE_PATH = 'Сделай для компании дело. '.repeat(100).trim();
const COMPANY = { name: 'u7-dev', description: DESCRIPTION, members: 1 };

const about = {
  data: {
    company: { ...COMPANY, voicePath: VOICE_PATH, names: [], more: 0 },
  },
} as never;
const welcome = {
  data: { recognized: true, company: { ...COMPANY, place: 'none' } },
} as never;

const textOf = (message: ViewMessage) =>
  'text' in message ? message.text.map(({ text }) => text).join('') : '';
const words = (text: string) => text.split(/\s+/).filter(Boolean);

describe('слова компании длиннее сообщения', () => {
  it.each([
    [
      '«О компании»',
      [AboutCompanyView.render(about, kit)].flat(),
      `u7-dev ${DESCRIPTION} В компании 1 человек Как получить голос в общих решениях ${VOICE_PATH} Есть вопрос — напиши руководителю, он ответит сам.`,
    ],
    [
      '«Старт»',
      [WelcomeView.render(welcome, kit)].flat(),
      `Здравствуй! Это бот компании u7-dev. ${DESCRIPTION} О компании В компании: 1 человек Есть задача для нас или хочешь здесь работать — загляни ниже и напиши руководителю. Знакомство ничего не стоит и ни к чему не обязывает. Я записал тебя, чтобы узнавать при встрече.`,
    ],
  ])(
    '%s — несколько сообщений, слова целы, кнопки у последнего',
    (_title, messages, all) => {
      const texts = messages.map(textOf);

      expect(texts.length).toBeGreaterThan(1);
      expect(Math.max(...texts.map((text) => text.length))).toBeLessThanOrEqual(
        TELEGRAM_CAPABILITIES.textWithOptions.max,
      );
      expect(words(texts.join(' '))).toEqual(words(all));
      expect(
        messages.map(({ options }) => options.map(({ kind }) => kind)),
      ).toEqual([...messages.slice(1).map(() => []), ['action']]);
    },
  );
});
