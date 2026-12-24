import { WelcomeScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { whole } from '../shared/whole';

type Welcome = DataOf<typeof WelcomeScreenDef>;

/** Имя, пока open-polis его не назвал. */
const COMPANY_NAME = 'u7-dev';

/** Описания нет — запасная строка бота. */
const FALLBACK = 'Делаем IT для компаний и госаппарата Уральска.';

const NOT_ALL = 'Сейчас не всё открывается, попробуй чуть позже.';
const COME_IN =
  'Есть задача или хочешь работать с нами — заходи в «Приёмную»: там всё о нас и как написать руководителю.';
/** Неузнанному: кнопок под сообщением нет. */
const COME_LATER =
  'Есть задача или хочешь работать с нами — загляни чуть позже, расскажу, как написать руководителю.';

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
    if (recognized) {
      text.paragraph().text('Я тебя записал, чтобы узнавать при встрече.');
    }
    const { options } = ViewRows.of(kit.options).join('sections', [
      'lobby',
      'help',
    ]);
    return whole(kit, text.build(), options);
  },
});
