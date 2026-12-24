import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef, TimeZoneVo } from '@u7-dev/domain/user/contract';
import { CoreErrors, F } from 'dmg-core';
import { ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { CompanyPlace } from '../shared/company-summary';

/** 25 декабря 2026, 02:00 в Уральске: в UTC ещё 24-е. */
const SINCE = Date.UTC(2026, 11, 24, 21);

/**
 * «Что обо мне записано»: своя запись в общем списке людей. Чужую не показать:
 * параметров нет, человека определяет субъект беседы.
 */
export const MyRecordScreenDef = ScreenDef.define({
  name: 'myRecord',
  label: 'Что о тебе записано',
  description:
    'Имя, Telegram, часовой пояс и день записи — всё, что общий список людей хранит о человеке.',
  reads: [GetUsersByIdsUcDef, GetPolisUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя; нет — человек не назвался'),
    ),
    telegramId: F.int('Номер человека в Telegram'),
    nick: v.pipe(
      v.optional(v.string()),
      v.description('Ник в Telegram без «@»; нет — ника нет'),
    ),
    timeZone: v.pipe(
      v.optional(TimeZoneVo),
      v.description('Часовой пояс; нет — не задан'),
    ),
    since: F.timestamp('Когда человека записали'),
    place: v.pipe(
      v.optional(CompanyPlace),
      v.description('Место в компании; нет — сейчас не узнать'),
    ),
  }),
  catches: [CoreErrors.SERVICE_UNAVAILABLE],
  examples: {
    outsider: {
      label: 'Не состоит в компании',
      description: 'Записано всё, в компании человек не состоит.',
      params: {},
      data: {
        name: 'Сауле',
        telegramId: 7350001001,
        nick: 'saule',
        timeZone: 'Asia/Oral',
        since: SINCE,
        place: 'none',
      },
    },
    member: {
      label: 'Член компании',
      description: 'Состоящему о компании ничего не говорим.',
      params: {},
      data: {
        name: 'Нурлан',
        telegramId: 7350001002,
        since: SINCE,
        place: 'member',
      },
    },
    placeUnknown: {
      label: 'Место в компании неизвестно',
      description: 'open-polis молчит, имени и пояса нет.',
      params: {},
      data: { telegramId: 7350001003, since: SINCE },
    },
    farAway: {
      label: 'Живёт в другом поясе',
      description: 'День записи — по поясу человека: в Уральске уже следующий.',
      params: {},
      data: {
        name: 'Алия',
        telegramId: 7350001004,
        timeZone: 'America/New_York',
        since: SINCE,
      },
    },
  },
});
