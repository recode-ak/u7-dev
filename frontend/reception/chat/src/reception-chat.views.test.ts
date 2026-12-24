import { describe, expect, it } from 'bun:test';
import { receptionCodes } from '@u7-dev/fe-reception';
import {
  AboutCompanyScreenDef,
  HaveTaskScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
  MyRecordScreenDef,
  U7DevUiSetDef,
  WelcomeScreenDef,
  WorkWithUsScreenDef,
} from '@u7-dev/ui';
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
  receptionCodes({
    polisId: '',
    invitationAuthorId: '',
    logger: { error: () => {} },
  }),
]);
const preview = new ExamplePreview({
  set: U7DevUiSetDef,
  codes,
  renderer: new DialogRenderer(views),
});

const DESCRIPTION = 'Делаем приложения для компаний Уральска. Живём как полис.';
const FALLBACK = 'Делаем IT для компаний и госаппарата Уральска.';
const COME_IN =
  'Есть задача для нас или хочешь здесь работать — загляни ниже и напиши руководителю.';
const COME_LATER =
  'Есть задача для нас или хочешь здесь работать — загляни чуть позже, расскажу, как написать руководителю.';
const FREE = 'Знакомство ничего не стоит и ни к чему не обязывает.';
const RECORDED = 'Я записал тебя, чтобы узнавать при встрече.';
const BUTTON = `[О компании] [Хочу заказать]
[Работать у нас] [Как мы работаем]
[Руководитель] [Что обо мне записано]`;
const SHARED = 'Это общий список людей: им пользуются и соседние проекты.';

const WELCOME: Record<keyof typeof WelcomeScreenDef.examples, string> = {
  newcomer: `Здравствуй, Сауле! Это бот компании u7-dev.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 1 человек

${COME_IN}
${FREE}

${RECORDED}

${BUTTON}`,
  leader: `Здравствуй, Нурболат! Это бот компании u7-dev.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 2 человека
Ты в компании: руководитель

${COME_IN}
${FREE}

${RECORDED}

${BUTTON}`,
  member: `Здравствуй, Нурлан! Это бот компании u7-dev.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 5 человек
Ты в компании: член компании

${COME_IN}
${FREE}

${RECORDED}

${BUTTON}`,
  bareCompany: `Здравствуй, Сауле! Это бот компании u7-dev.

${FALLBACK}

О компании
В компании: 21 человек

${COME_IN}
${FREE}

${RECORDED}

${BUTTON}`,
  companySilent: `Здравствуй, Сауле! Это бот компании u7-dev.

${FALLBACK}

Сведения о компании сейчас не открываются, попробуй позже.

${COME_IN}
${FREE}

${RECORDED}

${BUTTON}`,
  nameless: `Здравствуй! Это бот компании u7-dev.

${FALLBACK}

Сведения о компании сейчас не открываются, попробуй позже.

${COME_IN}
${FREE}

${RECORDED}

${BUTTON}`,
  unrecognized: `Здравствуй! Сейчас не получается тебя узнать, попробуй позже.

${DESCRIPTION}

О компании
Руководитель: Нурболат
В компании: 1 человек

${COME_LATER}
${FREE}`,
  allSilent: `Здравствуй! Это бот компании u7-dev.

${FALLBACK}

Сейчас не всё открывается, попробуй позже.

${COME_LATER}
${FREE}`,
};

const RECORD: Record<keyof typeof MyRecordScreenDef.examples, string> = {
  outsider: `Что о тебе записано
Имя: Сауле
Ник в Telegram: @saule
Telegram ID: 7350001001
Часовой пояс: Уральск
В списке с 25 декабря 2026

${SHARED} В самой компании ты от этого не состоишь.`,
  member: `Что о тебе записано
Имя: Нурлан
Telegram ID: 7350001002
В списке с 25 декабря 2026

${SHARED}`,
  placeUnknown: `Что о тебе записано
Имя: не указано
Telegram ID: 7350001003
В списке с 25 декабря 2026

${SHARED}`,
  farAway: `Что о тебе записано
Имя: Алия
Telegram ID: 7350001004
Часовой пояс: Нью-Йорк
В списке с 24 декабря 2026

${SHARED}`,
};

const INVITATION = `Здравствуй! Я Нурболат, руководитель u7-dev.

Раньше у меня был бизнес. В 2018 году я продал его и перешёл в IT, делал стартапы. Сейчас занимаюсь u7-dev. В Уральске есть свои специалисты, и задачи местных компаний можно решать здесь.

u7-dev сводит бизнес и специалистов: мы вместе делаем настоящие коммерческие проекты.

Есть задача — расскажи о ней своими словами. Начнём с небольшой части. Понравится, что получилось, — продолжим вместе. А понадобятся свои специалисты — сможешь позвать их к себе.

Ищешь работу — напиши, что умеешь и чего хочешь. Начать можно и без опыта.`;

const LEADER: Record<keyof typeof LeaderScreenDef.examples, string> = {
  author: `${INVITATION}

Telegram: @0_nurbolat
Телефон: +70000000000

Обычно отвечаю в тот же день.`,
  noNick: `${INVITATION}

Написать отсюда пока нельзя: у руководителя нет ника в Telegram.
Телефон: +70000000000`,
  noPhone: `${INVITATION}

Telegram: @0_nurbolat

Обычно отвечаю в тот же день.`,
  silent: `${INVITATION}

Написать сейчас не получается, попробуй позже.`,
  another: `Руководитель: Алия

Напиши своими словами, что нужно.

Telegram: @0_aliya`,
  anotherUnnamed: `Руководитель

Напиши своими словами, что нужно.

Telegram: @0_aliya`,
  anotherNoNick: `Руководитель: Алия

Написать отсюда пока нельзя: у руководителя нет ника в Telegram.`,
  anotherLater: `Руководитель: Алия

Написать сейчас не получается, попробуй позже.`,
};

const HAVE_TASK = `Хочу заказать
Расскажи о своей задаче так, как рассказал бы знакомому: что мешает, что теряется, на что уходит время. Знать IT не нужно.

Например: теряются заказы в переписке, запись ведётся в тетради, люди стоят в очереди.

Скажем, можно ли помочь и как. Хватит простого и дешёвого — так и скажем. Не нужно ничего — тоже.

[Как мы работаем]
[Руководитель]`;

const WORK_WITH_US = `Работать у нас
Опыта нет — это не помеха. Заказы здесь настоящие. Компания только начинает свой путь: можно встать у истоков и работать напрямую с руководителем. Нужны не только айтишники, но и те, кто организует работу и держит порядок.

Работать можно по-разному: зарабатывать на заказах, сделать что-то бесплатно, как стажировку, или совмещать. Выбираешь ты, об условиях и оплате договоримся до начала работы.

Напиши, что умеешь и чего хочешь. Заказов ещё не было — так и скажи.

[О компании]
[Руководитель]`;

const HOW_WE_WORK = `Как мы работаем
Мы не просим согласовать всё до конца заранее. Договариваемся о ближайшей небольшой части, делаем её и показываем. Ты пробуешь, и вместе решаем, что дальше.

Заказчик платит помесячно, за отработанные часы, или за каждую готовую часть. Сумма зависит от задачи: договоримся о ней в самом начале, до работы. Без предупреждения она не вырастет.

Напиши, что нужно: с этого и начнём.

[Руководитель]`;

const ASK = `Есть вопрос — напиши руководителю, он ответит сам.

[Руководитель]`;

const ABOUT: Record<keyof typeof AboutCompanyScreenDef.examples, string> = {
  alone: `u7-dev
Делаем приложения для компаний Уральска.

Руководитель: Нурболат
В компании 1 человек: Нурболат

Как получить голос в общих решениях
Сделай для компании дело, результат которого приняли, и будь готов отвечать за общие решения.

${ASK}`,
  crowded: `u7-dev

Руководитель: Нурболат
В компании 12 человек: Нурболат, Нурлан и ещё 10

${ASK}`,
  bare: `u7-dev

В компании 5 человек

${ASK}`,
  silent: `Сведения о компании сейчас не открываются, попробуй позже.

[Руководитель]`,
};

describe('тексты раздела «Приёмная»', () => {
  it.each(Object.entries(WELCOME))('«Старт»: %s', async (example, text) => {
    expect(await preview.screen(WelcomeScreenDef, example)).toBe(text);
  });

  it.each(Object.entries(LEADER))(
    '«Руководитель»: %s',
    async (example, text) => {
      expect(await preview.screen(LeaderScreenDef, example)).toBe(text);
    },
  );

  it.each(Object.entries(ABOUT))('«О компании»: %s', async (example, text) => {
    expect(await preview.screen(AboutCompanyScreenDef, example)).toBe(text);
  });

  it('«Работать у нас»', async () => {
    expect(await preview.screen(WorkWithUsScreenDef, 'text')).toBe(
      WORK_WITH_US,
    );
  });

  it('«Как мы работаем»', async () => {
    expect(await preview.screen(HowWeWorkScreenDef, 'text')).toBe(HOW_WE_WORK);
  });

  it('ник руководителя — ссылка в его личную переписку', async () => {
    const examples = await ChatExamples.collect({ set: U7DevUiSetDef, codes });
    const messages = new MessagePreview(views, TELEGRAM_CAPABILITIES);
    const links = examples
      .screens()
      .filter(({ name }) => name === 'author')
      .flatMap(({ view }) => messages.screen(view))
      .flatMap(({ text }) => text)
      .flatMap(({ text, link }) => (link === undefined ? [] : [[text, link]]));

    expect(links).toEqual([['@0_nurbolat', 'https://t.me/0_nurbolat']]);
  });

  it('«Хочу заказать»', async () => {
    expect(await preview.screen(HaveTaskScreenDef, 'text')).toBe(HAVE_TASK);
  });

  it.each(Object.entries(RECORD))(
    '«Что о тебе записано»: %s',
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
    expect(bold('alone')).toEqual([
      'u7-dev',
      'Как получить голос в общих решениях',
    ]);
    expect(bold('text').toSorted()).toEqual([
      'Как мы работаем',
      'Работать у нас',
      'Хочу заказать',
    ]);
    expect(bold('outsider')).toEqual(['Что о тебе записано']);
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
      'Сейчас не получается открыть твою запись, попробуй позже.',
    );
  });

  it('примеры помещаются в сообщение (CH-01)', async () => {
    const examples = await ChatExamples.collect({ set: U7DevUiSetDef, codes });

    expect(
      new ExampleLimits(examples).check(views, TELEGRAM_CAPABILITIES),
    ).toEqual([]);
  });
});
