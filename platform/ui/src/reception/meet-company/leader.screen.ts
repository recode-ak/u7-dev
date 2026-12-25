import {
  GetCompanyTextsUcDef,
  STARTING_INVITATION,
} from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
import { WorkContactScreenDef } from './work-contact.screen';

// С цифры ник не начинается: в примерах — заведомо ничей. Номер — тоже.
const NICK = '0_nurbolat';
const PHONE = '+70000000000';
const INVITATION = STARTING_INVITATION;
const REPLY_TIME = 'Обычно отвечаю в тот же день.';

/**
 * «Руководитель»: личное приглашение, ник, телефон и срок ответа.
 * Чего руководитель о себе не написал, того на странице нет.
 */
export const LeaderScreenDef = ScreenDef.define({
  name: 'leader',
  label: 'Руководитель',
  description: 'Кто руководит компанией, его приглашение и как ему написать.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef, GetCompanyTextsUcDef],
  data: v.object({
    invitation: v.pipe(
      v.optional(v.string()),
      v.description('Приглашение руководителя; нет — не написал'),
    ),
    leader: v.pipe(
      v.optional(v.string()),
      v.description('Имя руководителя; нет — имя неизвестно'),
    ),
    contact: v.pipe(
      v.picklist(['open', 'noNick', 'later']),
      v.description(
        'Можно ли написать: open — да, noNick — у руководителя нет ника, later — сейчас не узнать',
      ),
    ),
    nick: v.pipe(
      v.optional(v.string()),
      v.description('Ник в Telegram без @; нет — написать нельзя'),
    ),
    phone: v.pipe(
      v.optional(v.string()),
      v.description('Телефон руководителя; нет — не показываем'),
    ),
    replyTime: v.pipe(
      v.optional(v.string()),
      v.description('Как скоро отвечает; нет — не обещаем'),
    ),
  }),
  actions: {
    talkOrder: {
      label: 'Обсудить заказ',
      description: 'Контакты того, кто отвечает за заказы.',
      to: (): readonly AnyScreenDef[] => [OrderContactScreenDef],
    },
    talkWork: {
      label: 'Обсудить работу',
      description: 'Контакты того, кто отвечает за работу у нас.',
      to: (): readonly AnyScreenDef[] => [WorkContactScreenDef],
    },
  },
  examples: {
    author: {
      label: 'Руководитель всё о себе написал',
      description: 'Приглашение, ник, телефон и срок ответа.',
      params: {},
      data: {
        invitation: INVITATION,
        leader: 'Нурболат',
        contact: 'open',
        nick: NICK,
        phone: PHONE,
        replyTime: REPLY_TIME,
      },
    },
    noNick: {
      label: 'Ника нет',
      description: 'Приглашение есть, написать нельзя.',
      params: {},
      data: {
        invitation: INVITATION,
        leader: 'Нурболат',
        contact: 'noNick',
        phone: PHONE,
      },
    },
    noPhone: {
      label: 'Телефона нет',
      description: 'Телефон не задан, ник есть.',
      params: {},
      data: {
        invitation: INVITATION,
        leader: 'Нурболат',
        contact: 'open',
        nick: NICK,
        replyTime: REPLY_TIME,
      },
    },
    silent: {
      label: 'Сервис молчит',
      description: 'Кто руководит или его ник, сейчас не узнать.',
      params: {},
      data: { invitation: INVITATION, contact: 'later' },
    },
    silentPhone: {
      label: 'Сервис молчит, телефон есть',
      description: 'Ника не узнать, но позвонить можно.',
      params: {},
      data: {
        invitation: INVITATION,
        contact: 'later',
        phone: '+70000000000',
      },
    },
    another: {
      label: 'Руководитель о себе не написал',
      description: 'Приглашения и телефона нет, ник есть.',
      params: {},
      data: {
        leader: 'Алия',
        contact: 'open',
        nick: '0_aliya',
      },
    },
    anotherUnnamed: {
      label: 'Не написал, и имени нет',
      description: 'Имени open-polis не знает, написать можно.',
      params: {},
      data: { contact: 'open', nick: '0_aliya' },
    },
    anotherNoNick: {
      label: 'Не написал, и ника нет',
      description: 'Приглашения нет, написать нельзя.',
      params: {},
      data: { leader: 'Алия', contact: 'noNick' },
    },
    anotherLater: {
      label: 'Не написал, сейчас не связаться',
      description: 'open-users молчит.',
      params: {},
      data: { leader: 'Алия', contact: 'later' },
    },
  },
});
