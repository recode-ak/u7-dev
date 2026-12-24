import { describe, expect, it } from 'bun:test';
import { receptionCodes } from '@u7-dev/fe-reception';
import {
  AboutCompanyScreenDef,
  HaveTaskScreenDef,
  HelpScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
  LobbyScreenDef,
  ProjectsUiModuleDef,
  ReceptionUiModuleDef,
  TextListScreenDef,
  TextPartScreenDef,
  U7DevUiSetDef,
  WelcomeScreenDef,
  WorkWithUsScreenDef,
} from '@u7-dev/ui';
import { neighbourCodes } from '@u7-dev/ui/testing';
import { AppCodeLoaders, ScreenPreview } from 'dmg-ui';
import {
  AppChatViews,
  ChatViews,
  DialogRenderer,
  MessagePreview,
  ScreenPresenter,
} from 'dmg-ui/chat-ui';
import { ExamplePreview } from 'dmg-ui/testing';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { receptionChatViews } from './reception-chat.views';

// Владелец текстов раздела: каждый пример экрана — целиком, как его видит
// человек. Тексты утвердил владелец продукта (первый бот, SC-1, SC-2, SC-3).

const views = AppChatViews.ofSet(U7DevUiSetDef, [
  receptionChatViews,
  ChatViews.of(
    ProjectsUiModuleDef,
    ProjectsUiModuleDef.screens.map((screen) =>
      ScreenPresenter.for(screen, () => screen.label),
    ),
  ),
]);
// Примеры несут готовые данные: компанию никто не читает.
const codes = AppCodeLoaders.ofSet(U7DevUiSetDef, [
  receptionCodes({
    polisId: '',
    logger: { error: () => {} },
  }),
  neighbourCodes(ProjectsUiModuleDef),
]);
const preview = new ExamplePreview({
  set: U7DevUiSetDef,
  codes,
  renderer: new DialogRenderer(views),
});

/** Экраны раздела, у которых есть такой пример, — для проверки разметки. */
const shown = (example: string) => {
  const screens = new ScreenPreview({ set: U7DevUiSetDef, codes });
  return Promise.all(
    ReceptionUiModuleDef.screens
      .filter(({ examples }) => Object.hasOwn(examples ?? {}, example))
      .map((def) =>
        screens.screen(def, example, {
          locale: 'ru-RU',
          timeZone: 'Asia/Oral',
          delegate: false,
          readOnly: false,
        }),
      ),
  );
};

const DESCRIPTION = 'Делаем приложения для компаний Уральска. Живём как полис.';
const FALLBACK =
  'Мы делаем приложения в Уральске, в первую очередь для местных компаний и города.';
const COME_IN =
  'Есть задача или хочешь работать с нами — заходи в «Приёмную»: там всё о нас и как написать руководителю.';
const COME_LATER =
  'Есть задача или хочешь работать с нами — загляни чуть позже, расскажу, как написать руководителю.';
const BUTTONS = '[Приёмная]\n[Проекты]\n[Помощь]';

const WELCOME: Record<keyof typeof WelcomeScreenDef.examples, string> = {
  newcomer: `Привет, Сауле! Это бот компании u7-dev.

${DESCRIPTION}

${COME_IN}

${BUTTONS}`,
  bareCompany: `Привет, Сауле! Это бот компании u7-dev.

${FALLBACK}

${COME_IN}

${BUTTONS}`,
  companySilent: `Привет, Сауле! Это бот компании u7-dev.

${FALLBACK}

${COME_IN}

${BUTTONS}`,
  nameless: `Привет! Это бот компании u7-dev.

${FALLBACK}

${COME_IN}

${BUTTONS}`,
  unrecognized: `Привет! Сейчас не получается тебя узнать, попробуй чуть позже.

${DESCRIPTION}

${COME_LATER}`,
  allSilent: `Привет! Это бот компании u7-dev.

${FALLBACK}

Сейчас не всё открывается, попробуй чуть позже.

${COME_LATER}`,
};

const lobby = (facts: string, ...own: string[]) => `Приёмная

Здесь всё о нас: кто мы, как работаем и кому написать.

${facts}

Есть задача — жми «Хочу заказать».

Хочешь к нам на работу — жми «Работать у нас».

Хочешь о нас узнать — тыкай на все кнопки)

Знакомство ничего не стоит и ни к чему не обязывает.

[О компании] [Хочу заказать]
[Работать у нас] [Как мы работаем]
${['[Руководитель]', ...own].join('\n')}`;

const LOBBY: Record<keyof typeof LobbyScreenDef.examples, string> = {
  outsider: lobby('Руководитель: Нурболат\nВ компании: 1 человек'),
  leader: lobby(
    'Руководитель: Нурболат\nВ компании: 2 человека\nТы в компании: руководитель',
    '[Править тексты]',
  ),
  newLeader: lobby(
    `Руководитель: Нурболат
В компании: 1 человек
Ты в компании: руководитель

На странице «Руководитель» не хватает: приглашение, телефон, срок ответа. Добавь в «Править тексты».`,
    '[Править тексты]',
  ),
  member: lobby(
    'Руководитель: Нурболат\nВ компании: 5 человек\nТы в компании: член компании',
  ),
  bareCompany: lobby('В компании: 21 человек'),
  companySilent: lobby(
    'Сведения о компании сейчас не открываются, загляни чуть позже.',
  ),
};

const TEXT_LIST: Record<keyof typeof TextListScreenDef.examples, string> = {
  leaderEdits: `Править тексты

Что меняем? О тебе — приглашение, телефон и срок ответа, остальное — тексты страниц.

[Приглашение] [Телефон] [Срок ответа]
[Хочу заказать] [Работать у нас]
[Как мы работаем]`,
  notLeader: `Править тексты

Править может только руководитель. Если это ты — загляни чуть позже.`,
};

const HELP = `Помощь

Я бот компании u7-dev: рассказываю о нас и помогаю связаться с руководителем.

Жми кнопки под сообщением. «Назад» вернёт на прошлую страницу, /start — в самое начало. Текст я не разбираю, так что пиши сразу руководителю.

О тебе я храню имя, ник и Telegram ID, чтобы узнавать при встрече.

Остался вопрос — спроси руководителя, он ответит сам.

[Руководитель]`;

const INVITATION = `Я Нурболат, руководитель u7-dev.

Есть задача — напиши в личку, перейдя по ссылке ниже.`;

const LEADER: Record<keyof typeof LeaderScreenDef.examples, string> = {
  author: `${INVITATION}

Telegram: @0_nurbolat
Телефон: +70000000000

Обычно отвечаю в тот же день.`,
  noNick: `${INVITATION}

Написать отсюда пока не получится: у руководителя нет ника в Telegram.
Телефон: +70000000000`,
  noPhone: `${INVITATION}

Telegram: @0_nurbolat

Обычно отвечаю в тот же день.`,
  silent: `${INVITATION}

Написать сейчас не получается, попробуй чуть позже.`,
  silentPhone: `${INVITATION}

Ник сейчас не открывается. Позвони или загляни чуть позже.
Телефон: +70000000000`,
  another: `Руководитель: Алия

Напиши своими словами, что тебе нужно.

Telegram: @0_aliya`,
  anotherUnnamed: `Руководитель

Напиши своими словами, что тебе нужно.

Telegram: @0_aliya`,
  anotherNoNick: `Руководитель: Алия

Написать отсюда пока не получится: у руководителя нет ника в Telegram.`,
  anotherLater: `Руководитель: Алия

Написать сейчас не получается, попробуй чуть позже.`,
};

const haveTask = (write: string) => `Хочу заказать

Расскажи о своей задаче, как рассказал бы знакомому: что мешает, что теряется, на что уходит время. Разбираться в IT не нужно.

Например: заказы теряются в переписке, запись ведётся в тетради, люди стоят в очереди.

${write}

[Как мы работаем]
[Руководитель]`;

const HAVE_TASK: Record<keyof typeof HaveTaskScreenDef.examples, string> = {
  text: haveTask(`Хочешь поговорить о своём заказе — есть два пути:
1. Перейди по нику в личку и пиши прямо в Telegram, отправляй документы и голосовые.
2. Позвони по телефону ниже.

Написать в Telegram: @0_nurbolat
Позвонить: +70000000000`),
  noPhone:
    haveTask(`Хочешь поговорить о своём заказе — перейди по нику в личку и пиши прямо в Telegram, отправляй документы и голосовые.

Написать в Telegram: @0_nurbolat`),
  noNick: haveTask(`Хочешь поговорить о своём заказе — позвони по телефону ниже.

Позвонить: +70000000000`),
  silent: haveTask(
    'Связаться с руководителем сейчас не получается, загляни чуть позже.',
  ),
};

const WORK_WITH_US = `Работать у нас

У нас работа, а не благотворительность: заказы настоящие, и заказчик ждёт результат. Поэтому нужны твои навыки и желание работать. Не только в IT: ещё нужны те, кто умеет организовать дело и держать порядок.

Опыт не обязателен. Но без него сложнее показать, чем ты можешь быть полезен, а ценим мы людей только за это.

Можно зарабатывать на заказах, а можно начать с бесплатного дела, как со стажировки, и показать себя. Об условиях договариваемся до начала работы.

Напиши руководителю, что умеешь, чего хочешь и чем можешь быть полезен. Есть что показать — сразу присылай.

[О компании]
[Руководитель]`;

const HOW_WE_WORK = `Как мы работаем

Делать программы можно по-разному. Коротко про два способа.

Первый называют «водопад». Сначала всё подробно описывают на бумаге, потом долго делают и только в конце показывают. Звучит надёжно, но жизнь за это время меняется, и готовое может оказаться не тем, что нужно. А переделывать уже дорого.

Второй — agile, «гибкий». Сделали небольшую часть, показали, ты её попробовал, и вместе решили, что дальше. Если ошиблись, это видно сразу, и поправить недорого.

Мы работаем вторым способом. Договариваемся о ближайшей небольшой части, делаем её и показываем. Планы поменялись — скажи, мы поменяем код.

Оплачивать нашу работу можно двумя способами:

1. За каждую часть. Перед работой оцениваем небольшую часть и согласовываем с тобой цену. Плюс: понятно, сколько будет стоить работа. Минус: на каждой части тратим силы на согласование объёма, сроков и стоимости.

2. По часам. Платишь по часовой ставке. Плюс: договорились один раз и работаем дальше до конца. Минус: нужно твоё доверие, что мы не обманем.

Напиши, что нужно: с этого и начнём.

[Руководитель]`;

const TEXT_PART: Record<keyof typeof TextPartScreenDef.examples, string> = {
  page: `Хочу заказать

Расскажи о своей задаче, как рассказал бы знакомому: что мешает, что теряется, на что уходит время. Разбираться в IT не нужно.

Например: заказы теряются в переписке, запись ведётся в тетради, люди стоят в очереди.

Ник и телефон я поставлю под текстом сам.

[Изменить]
[Вернуть прежний]`,
  empty: `Телефон

Пока пусто. Нажми «Изменить» и пришли номер с плюсом, например +70000000000.

[Изменить]`,
  closed: WORK_WITH_US.replace(
    '[О компании]\n[Руководитель]',
    'Править может только руководитель. Если это ты — загляни чуть позже.',
  ),
};

const ASK = `Остался вопрос — напиши руководителю, он ответит сам.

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
  silent: `Сведения о компании сейчас не открываются, загляни чуть позже.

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

  it.each(['author', 'text'])(
    'ник руководителя — ссылка в его личную переписку: %s',
    async (example) => {
      const messages = new MessagePreview(views, TELEGRAM_CAPABILITIES);
      const links = (await shown(example))
        .flatMap((view) => messages.screen(view))
        .flatMap(({ text }) => text)
        .flatMap(({ text, link }) =>
          link === undefined ? [] : [[text, link]],
        );

      expect(links).toEqual([['@0_nurbolat', 'https://t.me/0_nurbolat']]);
    },
  );

  it.each(Object.entries(HAVE_TASK))(
    '«Хочу заказать»: %s',
    async (example, text) => {
      expect(await preview.screen(HaveTaskScreenDef, example)).toBe(text);
    },
  );

  it('«Помощь»', async () => {
    expect(await preview.screen(HelpScreenDef, 'text')).toBe(HELP);
  });

  it.each(Object.entries(TEXT_LIST))(
    '«Править тексты»: %s',
    async (example, text) => {
      expect(await preview.screen(TextListScreenDef, example)).toBe(text);
    },
  );

  it.each(Object.entries(TEXT_PART))('Правка: %s', async (example, text) => {
    expect(await preview.screen(TextPartScreenDef, example)).toBe(text);
  });

  it.each(Object.entries(LOBBY))('«Приёмная»: %s', async (example, text) => {
    expect(await preview.screen(LobbyScreenDef, example)).toBe(text);
  });
});

describe('вид в Telegram', () => {
  it('жирным — имя компании и заголовки', async () => {
    const messages = new MessagePreview(views, TELEGRAM_CAPABILITIES);
    const bold = async (example: string) =>
      (await shown(example))
        .flatMap((view) => messages.screen(view))
        .flatMap(({ text }) => text)
        .filter(({ styles }) => styles.includes('bold'))
        .map(({ text }) => text);

    expect(await bold('newcomer')).toEqual(['u7-dev']);
    expect(await bold('alone')).toEqual([
      'u7-dev',
      'Как получить голос в общих решениях',
    ]);
    expect((await bold('text')).toSorted()).toEqual([
      'agile, «гибкий»',
      '«водопад»',
      'За каждую часть.',
      'Как мы работаем',
      'По часам.',
      'Помощь',
      'Работать у нас',
      'Хочу заказать',
      'вторым способом',
    ]);
    expect(await bold('outsider')).toEqual(['Приёмная']);
  });
});
