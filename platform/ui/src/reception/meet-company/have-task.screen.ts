import {
  GetCompanyTextsUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';

const TEXT = STARTING_TEXTS.order;

/** «Хочу заказать»: что рассказать о своём деле и кому написать. */
export const HaveTaskScreenDef = ScreenDef.define({
  name: 'haveTask',
  label: 'Хочу заказать',
  description:
    'Заказчику: рассказать о задаче своими словами и написать руководителю.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef, GetCompanyTextsUcDef],
  data: v.object({
    text: v.pipe(v.string(), v.description('Текст страницы')),
    nick: v.pipe(
      v.optional(v.string()),
      v.description('Ник руководителя без @; нет — сейчас не написать'),
    ),
    phone: v.pipe(
      v.optional(v.string()),
      v.description('Телефон руководителя; нет — не показываем'),
    ),
  }),
  actions: {
    howWeWork: {
      label: 'Как мы работаем',
      description: 'Работа частями и оплата.',
      to: (): readonly AnyScreenDef[] => [HowWeWorkScreenDef],
    },
    leader: {
      label: 'Руководитель',
      description: 'Кто ответит и как ему написать.',
      to: (): readonly AnyScreenDef[] => [LeaderScreenDef],
    },
  },
  examples: {
    text: {
      label: 'Ник и телефон есть',
      description: 'Связаться с руководителем можно прямо отсюда.',
      params: {},
      // С цифры ник не начинается: заведомо ничей. Номер — тоже.
      data: { text: TEXT, nick: '0_nurbolat', phone: '+70000000000' },
    },
    noPhone: {
      label: 'Телефона нет',
      description: 'Остаётся личка.',
      params: {},
      data: { text: TEXT, nick: '0_nurbolat' },
    },
    noNick: {
      label: 'Ника нет',
      description: 'Ника нет или сервис молчит: остаётся телефон.',
      params: {},
      data: { text: TEXT, phone: '+70000000000' },
    },
    silent: {
      label: 'Ни ника, ни телефона',
      description: 'Зовём на страницу руководителя.',
      params: {},
      data: { text: TEXT },
    },
  },
});
