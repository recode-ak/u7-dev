import { type CompanySummary, WelcomeScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

type Welcome = DataOf<typeof WelcomeScreenDef>;

/** Имя, пока open-polis его не назвал. */
const COMPANY_NAME = 'u7-dev';

/** Описания нет — запасная строка бота. */
const FALLBACK = 'Делаем IT для компаний и госаппарата Уральска.';

const PLACES = { leader: 'руководитель', member: 'член компании' } as const;

const NO_COMPANY =
  'Сведения о компании сейчас не открываются, попробуйте позже.';
const NOT_ALL = 'Сейчас не всё открывается, попробуйте позже.';
const ONLY_STARTING =
  'Мы только начинаем: заказать работу или прийти в команду через бота пока нельзя.';

const plural = new Intl.PluralRules('ru');

/** «2 человека», но «1 человек», «5 человек», «21 человек». */
const people = (count: number): string =>
  `${count} ${plural.select(count) === 'few' ? 'человека' : 'человек'}`;

/** Кто не узнан при живой компании, тому — почему; прочим — чей это бот. */
const greet = (text: TextBuilder, { recognized, name, company }: Welcome) => {
  text.text(name === undefined ? 'Здравствуйте! ' : `Здравствуйте, ${name}! `);
  if (!recognized && company !== undefined) {
    text.text('Сейчас не получается вас узнать, попробуйте позже.');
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
    text.line().text(`Вы в компании: ${PLACES[company.place]}`);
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
    text.paragraph().text(ONLY_STARTING);
    text.line().text('Знакомство ничего не стоит и ни к чему не обязывает.');
    if (recognized) {
      text.paragraph().text('Вы записаны, чтобы я узнавал вас при встрече.');
    }
    return kit.message(text.build());
  },
});
