import { MyRecordScreenDef } from '@u7-dev/ui';
import { CoreErrors } from 'dmg-core';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const LATER = 'Сейчас не получается открыть вашу запись, попробуйте позже.';

const part = (
  at: number,
  locale: string,
  options: Intl.DateTimeFormatOptions,
  type: Intl.DateTimeFormatPartTypes,
): string =>
  new Intl.DateTimeFormat(locale, options)
    .formatToParts(at)
    .find((found) => found.type === type)?.value ?? '';

/** «25 декабря 2026»: без «г.», которое ставит `Intl`. */
const day = (at: number, locale: string, timeZone: string): string => {
  const options = {
    timeZone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  } as const;
  return (['day', 'month', 'year'] as const)
    .map((type) => part(at, locale, options, type))
    .join(' ');
};

/** Пояс словами: у большинства — город («Уральск»), имени IANA человек не знает. */
const place = (at: number, locale: string, timeZone: string): string =>
  part(at, locale, { timeZone, timeZoneName: 'shortGeneric' }, 'timeZoneName');

/**
 * «Что обо мне записано» в беседе. День записи — по поясу человека, а не
 * задан — по поясу беседы. «Назад» ставит беседа.
 */
export const MyRecordView = ScreenPresenter.of(MyRecordScreenDef, {
  render: ({ data, context }, kit) => {
    if (data === undefined) return kit.message(MyRecordScreenDef.label);
    const { name, telegramId, nick, timeZone, since } = data;
    const { locale } = context;
    const text = new TextBuilder()
      .bold(MyRecordScreenDef.label)
      .line()
      .text(`Имя: ${name ?? 'не указано'}`);
    if (nick !== undefined) text.line().text(`Ник в Telegram: @${nick}`);
    text.line().text(`Номер в Telegram: ${telegramId}`);
    if (timeZone !== undefined) {
      text.line().text(`Часовой пояс: ${place(since, locale, timeZone)}`);
    }
    text
      .line()
      .text(`Записаны с ${day(since, locale, timeZone ?? context.timeZone)}`)
      .paragraph()
      .text(
        'Это общий список людей: им пользуются и соседние проекты, например школа программирования.',
      );
    if (data.place === 'none') {
      text.text(' В самой компании вы от этого не состоите.');
    }
    return kit.message(text.build());
  },
  caught: {
    [CoreErrors.SERVICE_UNAVAILABLE.code]: LATER,
  },
});
