import { describe, expect, it } from 'bun:test';
import { receptionCodes } from '@u7-dev/fe-reception';
import { MyRecordScreenDef, U7DevUiSetDef, WelcomeScreenDef } from '@u7-dev/ui';
import { AppCodeLoaders } from 'dmg-ui';
import { AppChatViews, DialogRenderer, MessagePreview } from 'dmg-ui/chat-ui';
import { ChatExamples, ExampleLimits } from 'dmg-ui/chat-ui/testing';
import { ExamplePreview } from 'dmg-ui/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { receptionChatViews } from './reception-chat.views';

// Владелец текстов раздела: каждый пример экрана — целиком, как его видит
// человек. Тексты утвердил владелец продукта (первый бот, SC-1, SC-2, SC-3).

const views = AppChatViews.ofSet(U7DevUiSetDef, [receptionChatViews]);
// Примеры несут готовые данные: компанию никто не читает.
const codes = AppCodeLoaders.ofSet(U7DevUiSetDef, [
  receptionCodes({ polisId: '', logger: { error: () => {} } }),
]);
const preview = new ExamplePreview({
  set: U7DevUiSetDef,
  codes,
  renderer: new DialogRenderer(views),
});

const DESCRIPTION = 'Делаем приложения для компаний Уральска. Живём как полис.';
const FALLBACK = 'Делаем IT для компаний и госаппарата Уральска.';
const ONLY_STARTING =
  'Мы только начинаем: заказать работу или прийти в команду через бота пока нельзя.';
const FREE = 'Знакомство ничего не стоит и ни к чему не обязывает.';
const RECORDED = 'Вы записаны, чтобы я узнавал вас при встрече.';
const BUTTON = '[Что обо мне записано]';
const SHARED =
  'Это общий список людей: им пользуются и соседние проекты, например школа программирования.';

const WELCOME: Record<keyof typeof WelcomeScreenDef.examples, string> = {
  newcomer: `Здравствуйте, Сауле! Это бот компании u7-dev.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 1 человек

${ONLY_STARTING}
${FREE}

${RECORDED}

${BUTTON}`,
  leader: `Здравствуйте, Нурболат! Это бот компании u7-dev.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 2 человека
Вы в компании: руководитель

${ONLY_STARTING}
${FREE}

${RECORDED}

${BUTTON}`,
  member: `Здравствуйте, Нурлан! Это бот компании u7-dev.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 5 человек
Вы в компании: член компании

${ONLY_STARTING}
${FREE}

${RECORDED}

${BUTTON}`,
  bareCompany: `Здравствуйте, Сауле! Это бот компании u7-dev.

${FALLBACK}

О компании
В компании: 21 человек

${ONLY_STARTING}
${FREE}

${RECORDED}

${BUTTON}`,
  companySilent: `Здравствуйте, Сауле! Это бот компании u7-dev.

${FALLBACK}

Сведения о компании сейчас не открываются, попробуйте позже.

${ONLY_STARTING}
${FREE}

${RECORDED}

${BUTTON}`,
  nameless: `Здравствуйте! Это бот компании u7-dev.

${FALLBACK}

Сведения о компании сейчас не открываются, попробуйте позже.

${ONLY_STARTING}
${FREE}

${RECORDED}

${BUTTON}`,
  unrecognized: `Здравствуйте! Сейчас не получается вас узнать, попробуйте позже.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 1 человек

${ONLY_STARTING}
${FREE}`,
  allSilent: `Здравствуйте! Это бот компании u7-dev.

${FALLBACK}

Сейчас не всё открывается, попробуйте позже.

${ONLY_STARTING}
${FREE}`,
};

const RECORD: Record<keyof typeof MyRecordScreenDef.examples, string> = {
  outsider: `Что о вас записано
Имя: Сауле
Ник в Telegram: @saule
Номер в Telegram: 7350001001
Часовой пояс: Уральск
Записаны с 25 декабря 2026

${SHARED} В самой компании вы от этого не состоите.`,
  member: `Что о вас записано
Имя: Нурлан
Номер в Telegram: 7350001002
Записаны с 25 декабря 2026

${SHARED}`,
  placeUnknown: `Что о вас записано
Имя: не указано
Номер в Telegram: 7350001003
Записаны с 25 декабря 2026

${SHARED}`,
  farAway: `Что о вас записано
Имя: Алия
Номер в Telegram: 7350001004
Часовой пояс: Нью-Йорк
Записаны с 24 декабря 2026

${SHARED}`,
};

describe('тексты раздела «Приём»', () => {
  it.each(Object.entries(WELCOME))('«Старт»: %s', async (example, text) => {
    expect(await preview.screen(WelcomeScreenDef, example)).toBe(text);
  });

  it.each(Object.entries(RECORD))(
    '«Что о вас записано»: %s',
    async (example, text) => {
      expect(await preview.screen(MyRecordScreenDef, example)).toBe(text);
    },
  );
});

describe('вид в Telegram', () => {
  it('жирным — имя компании и заголовки', async () => {
    const examples = await ChatExamples.collect({ set: U7DevUiSetDef, codes });
    const messages = new MessagePreview(views, TELEGRAM_CAPABILITIES);
    const bold = (example: string) =>
      examples
        .screens()
        .filter(({ name }) => name === example)
        .flatMap(({ view }) => messages.screen(view))
        .flatMap(({ text }) => text)
        .filter(({ styles }) => styles.includes('bold'))
        .map(({ text }) => text);

    expect(bold('newcomer')).toEqual(['u7-dev', 'О компании']);
    expect(bold('outsider')).toEqual(['Что о вас записано']);
  });

  it('запись не открывается — «позже», а не пустая запись', async () => {
    const kit = new RuntimeKit(codes);
    const screen = await kit.runtime.open(
      MyRecordScreenDef.at({}),
      RuntimeKit.options({ subject: undefined }),
    );
    const [message] = new MessagePreview(views, TELEGRAM_CAPABILITIES).screen(
      screen.view(),
    );

    expect(message?.text.map(({ text }) => text).join('')).toBe(
      'Сейчас не получается открыть вашу запись, попробуйте позже.',
    );
  });

  it('примеры помещаются в сообщение (CH-01)', async () => {
    const examples = await ChatExamples.collect({ set: U7DevUiSetDef, codes });

    expect(
      new ExampleLimits(examples).check(views, TELEGRAM_CAPABILITIES),
    ).toEqual([]);
  });
});
