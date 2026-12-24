import { type CompanySummary, WelcomeScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { people } from '../shared/people';
import { whole } from '../shared/whole';

type Welcome = DataOf<typeof WelcomeScreenDef>;

/** Имя, пока open-polis его не назвал. */
const COMPANY_NAME = 'u7-dev';

/** Описания нет — запасная строка бота. */
const FALLBACK = 'Делаем IT для компаний и госаппарата Уральска.';

const PLACES = { leader: 'руководитель', member: 'член компании' } as const;

const NO_COMPANY = 'Сведения о компании сейчас не открываются, попробуй позже.';
const NOT_ALL = 'Сейчас не всё открывается, попробуй позже.';
const COME_IN =
  'Есть задача для нас или хочешь здесь работать — загляни ниже и напиши руководителю.';
/** Неузнанному: кнопок под сообщением нет. */
const COME_LATER =
  'Есть задача для нас или хочешь здесь работать — загляни чуть позже, расскажу, как написать руководителю.';

/** Кто не узнан при живой компании, тому — почему; прочим — чей это бот. */
const greet = (text: TextBuilder, { recognized, name, company }: Welcome) => {
  text.text(name === undefined ? 'Здравствуй! ' : `Здравствуй, ${name}! `);
  if (!recognized && company !== undefined) {
    text.text('Сейчас не получается тебя узнать, попробуй позже.');
    return;
  }
  text
    .text('Это бот компании ')
    .bold(company?.name ?? COMPANY_NAME)
    .text('.');
};

const about = (text: TextBuilder, company: CompanySummary) => {
  text.bold('О компании');
  if (company.leader !== undefined) {
    text.line().text(`Руководитель: ${company.leader}`);
  }
  text.line().text(`В компании: ${people(company.members)}`);
  if (company.place !== 'none') {
    text.line().text(`Ты в компании: ${PLACES[company.place]}`);
  }
};

/** «Старт» в беседе; порядок абзацев утверждён владельцем продукта. */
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
    if (company === undefined) text.text(recognized ? NO_COMPANY : NOT_ALL);
    else about(text, company);
    text.paragraph().text(recognized ? COME_IN : COME_LATER);
    text.line().text('Знакомство ничего не стоит и ни к чему не обязывает.');
    if (recognized) {
      text.paragraph().text('Я записал тебя, чтобы узнавать при встрече.');
    }
    const { options } = ViewRows.of(kit.options)
      .join('company', ['about', 'task'])
      .join('work', ['work', 'howWeWork'])
      .join('people', ['leader', 'record']);
    return whole(kit, text.build(), options);
  },
});
