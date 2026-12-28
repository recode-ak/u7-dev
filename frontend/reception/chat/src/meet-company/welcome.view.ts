import { whole } from '@u7-dev/chat-kit';
import { WelcomeScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

type Welcome = DataOf<typeof WelcomeScreenDef>;

/** Имя, пока open-polis его не назвал. */
const COMPANY_NAME = 'u7-dev';

/** Описания нет — запасная строка бота. */
const FALLBACK =
  'Мы делаем приложения в Уральске, в первую очередь для местных компаний и города.';

const NOT_ALL = 'Сейчас не всё открывается, попробуй чуть позже.';
const COME_IN =
  'Есть задача или хочешь работать с нами — заглядывай в «Приёмную»: там всё о нас и наши контакты.';
/** Неузнанному: кнопок под сообщением нет. */
const COME_LATER =
  'Есть задача или хочешь работать с нами — загляни чуть позже, покажу контакты.';

/** Кто не узнан при живой компании, тому — почему; прочим — чей это бот. */
const greet = (text: TextBuilder, { recognized, name, company }: Welcome) => {
  text.text(name === undefined ? 'Привет! ' : `Привет, ${name}! `);
  if (!recognized && company !== undefined) {
    text.text('Сейчас не получается тебя узнать, попробуй чуть позже.');
    return;
  }
  text
    .text('Это бот компании ')
    .bold(company?.name ?? COMPANY_NAME)
    .text('.');
};

/** «Старт» в беседе. */
export const WelcomeView = ScreenPresenter.of(WelcomeScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(WelcomeScreenDef.label);
    const { recognized, company } = data;
    const text = new TextBuilder();
    greet(text, data);
    text
      .paragraph()
      .text(company?.description ?? FALLBACK)
      .paragraph();
    if (!recognized && company === undefined) text.text(NOT_ALL).paragraph();
    text.text(recognized ? COME_IN : COME_LATER);
    const { options } = ViewRows.of(kit.options).join('tasks', [
      'tasks',
      'authored',
    ]);
    return whole(kit, text.build(), options);
  },
});
