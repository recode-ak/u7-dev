import { fact } from '@u7-dev/chat-kit';
import { SummaryTimesScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

const SILENT = 'Расписание сейчас не открывается, загляни чуть позже.';
const DAY_SILENT = 'Когда собирают итог дня, сейчас не прочитать.';
const WEEK_SILENT = 'Когда собирают итог недели, сейчас не прочитать.';
/** Час сборки — не час сообщения: ночью не пишем. */
const TOLD =
  'Сообщение приходит организаторам, когда итог готов, но не раньше 9:00 и не позже 21:00.';
const ONLY_ORGANIZER = 'Менять это может организатор компании.';

const WEEKDAYS = [
  'понедельникам',
  'вторникам',
  'средам',
  'четвергам',
  'пятницам',
  'субботам',
  'воскресеньям',
] as const;

/** «Когда собирают итоги» в беседе. */
export const SummaryTimesView = ScreenPresenter.of(SummaryTimesScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(SummaryTimesScreenDef.label);
    if (data === undefined) return kit.message(text.build());
    const { day, week, canEdit } = data;
    if (day === undefined && week === undefined) {
      return kit.message(text.paragraph().text(SILENT).build());
    }
    const { options } = ViewRows.of(kit.options).join('change', [
      'changeDay',
      'changeWeek',
    ]);
    text.paragraph();
    if (day === undefined) text.text(DAY_SILENT);
    else {
      fact(text, 'Итог дня', `каждый день в ${day.hour}:00.`);
      text.line().text(`Следующий соберут в ${day.next}.`);
    }
    text.paragraph();
    if (week === undefined) text.text(WEEK_SILENT);
    else {
      const on = WEEKDAYS[week.weekday - 1];
      fact(text, 'Итог недели', `по ${on} в ${week.hour}:00.`);
      text
        .line()
        .text(
          week.gather === undefined
            ? `За ${week.words} собирают прямо сейчас.`
            : `За ${week.words} соберут в ${week.gather}.`,
        );
    }
    text.paragraph().text(TOLD);
    if (canEdit === false) text.paragraph().text(ONLY_ORGANIZER);
    return kit.message(text.build(), options);
  },
});
