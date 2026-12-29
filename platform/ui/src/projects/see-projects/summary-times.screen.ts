import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  CompanyDayErrors,
  CompanyWeekErrors,
  GetSummaryTimeUcDef,
  GetWeekTimeUcDef,
  SetSummaryTimeUcDef,
  SetWeekTimeUcDef,
} from '@u7-dev/domain/reports/contract';
import { CoreErrors, F } from 'dmg-core';
import { type AnyScreenDef, fieldShow, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HourText, WeekTimeText } from '../shared/week-time-text';

const hour = (what: string) =>
  v.pipe(v.number(), v.description(`${what}, 0–23, по часам компании`));

const DAY = { hour: 5, next: '5:00 31 декабря', timeZone: 'Asia/Oral' };
const WEEK = {
  weekday: 1,
  hour: 9,
  words: '28 декабря – 3 января',
  gather: '9:00 4 января',
};

/** Когда собирают итоги компании: видят все, меняет организатор. */
export const SummaryTimesScreenDef = ScreenDef.define({
  name: 'summaryTimes',
  label: 'Когда собирают итоги',
  description:
    'Во сколько собирают итог дня, в какой день и час — итог недели; организатор меняет их здесь.',
  reads: [GetPolisUcDef, GetSummaryTimeUcDef, GetWeekTimeUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя компании; нет — сейчас не прочитать'),
    ),
    day: v.pipe(
      v.optional(
        v.object({
          hour: hour('Во сколько собирают итог дня'),
          next: v.pipe(v.string(), v.description('Когда соберут следующий')),
          timeZone: v.pipe(v.string(), v.description('Пояс компании, IANA')),
        }),
      ),
      v.description('Итог дня; нет — сейчас не прочитать'),
    ),
    week: v.pipe(
      v.optional(
        v.object({
          weekday: F.int('День недели, 1–7, понедельник — 1'),
          hour: hour('Во сколько собирают итог недели'),
          words: v.pipe(
            v.string(),
            v.description('Дни ближайшей недели, словами'),
          ),
          gather: v.pipe(
            v.optional(v.string()),
            v.description('Когда её соберут; нет — собирают прямо сейчас'),
          ),
        }),
      ),
      v.description('Итог недели; нет — сейчас не прочитать'),
    ),
    canEdit: v.pipe(
      v.optional(v.boolean()),
      v.description('Организатор ли это; нет — не узнали'),
    ),
  }),
  actions: {
    changeDay: {
      label: 'Час итога дня',
      description: 'Новый час, пояс прежний.',
      uc: SetSummaryTimeUcDef,
      input: v.object({ hour: v.pipe(HourText, fieldShow({ label: false })) }),
      to: (): readonly AnyScreenDef[] => [SummaryTimesScreenDef],
    },
    changeWeek: {
      label: 'День и час недели',
      description: 'Новые день недели и час одной строкой.',
      uc: SetWeekTimeUcDef,
      input: v.object({
        time: v.pipe(WeekTimeText, fieldShow({ label: false })),
      }),
      to: (): readonly AnyScreenDef[] => [SummaryTimesScreenDef],
    },
  },
  catches: [
    CompanyDayErrors.TIME_SAME,
    CompanyWeekErrors.TIME_SAME,
    CoreErrors.SERVICE_UNAVAILABLE,
  ],
  notes: {
    changed: {
      label: 'Готово. Ниже — когда соберут следующий.',
      description: 'Новое расписание записано.',
    },
    same: {
      label: 'Так уже и стоит.',
      description: 'Названо то, что действует сейчас.',
    },
    changeUnknown: {
      label:
        'Не знаю, записалось ли. Если ниже прежнее время, подожди полминуты и открой страницу снова.',
      description: 'open-polis не ответил: записано ли, неизвестно.',
    },
  },
  examples: {
    organizer: {
      label: 'Организатор',
      description: 'Может поменять и день, и неделю.',
      params: {},
      data: { name: 'u7-dev', day: DAY, week: WEEK, canEdit: true },
    },
    member: {
      label: 'Не организатор',
      description: 'Только смотрит.',
      params: {},
      data: { name: 'u7-dev', day: DAY, week: WEEK, canEdit: false },
    },
    gathering: {
      label: 'Неделю собирают',
      description: 'Час настал: прошлого в будущем времени не обещаем.',
      params: {},
      data: {
        name: 'u7-dev',
        day: DAY,
        week: { weekday: 2, hour: 9, words: '28 декабря' },
        canEdit: true,
      },
    },
    unknownRight: {
      label: 'Право не узнать',
      description: 'Расписание прочитано, люди компании — нет.',
      params: {},
      data: { name: 'u7-dev', day: DAY, week: WEEK },
    },
    silent: {
      label: 'open-polis молчит',
      description: 'Ни дня, ни недели.',
      params: {},
      data: {},
    },
  },
});
