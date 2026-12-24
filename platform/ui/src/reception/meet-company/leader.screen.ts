import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HaveTaskScreenDef } from './have-task.screen';

// С цифры ник не начинается: в примерах — заведомо ничей. Номер — тоже.
const NICK = '0_nurbolat';
const PHONE = '+70000000000';

/**
 * «Руководитель»: личное приглашение, ник и телефон. Приглашение
 * и телефон — одного человека: руководит другой — их нет, ник есть.
 */
export const LeaderScreenDef = ScreenDef.define({
  name: 'leader',
  label: 'Руководитель',
  description: 'Кто руководит компанией, его приглашение и как ему написать.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef],
  data: v.object({
    invitation: v.pipe(
      v.boolean(),
      v.description('Показывать ли приглашение: руководит его автор'),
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
      v.description('Телефон автора приглашения; нет — не показываем'),
    ),
  }),
  actions: {
    task: {
      label: 'Хочу заказать',
      description: 'Тому, кому нужна работа компании.',
      to: (): readonly AnyScreenDef[] => [HaveTaskScreenDef],
    },
  },
  examples: {
    author: {
      label: 'Руководит автор приглашения',
      description: 'Приглашение, ник и телефон.',
      params: {},
      data: {
        invitation: true,
        leader: 'Нурболат',
        contact: 'open',
        nick: NICK,
        phone: PHONE,
      },
    },
    noNick: {
      label: 'Ника нет',
      description: 'Приглашение есть, написать нельзя.',
      params: {},
      data: {
        invitation: true,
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
        invitation: true,
        leader: 'Нурболат',
        contact: 'open',
        nick: NICK,
      },
    },
    silent: {
      label: 'Сервис молчит',
      description: 'Кто руководит или его ник, сейчас не узнать.',
      params: {},
      data: { invitation: true, contact: 'later' },
    },
    another: {
      label: 'Руководит другой человек',
      description: 'Чужого приглашения и телефона нет, ник есть.',
      params: {},
      data: {
        invitation: false,
        leader: 'Алия',
        contact: 'open',
        nick: '0_aliya',
      },
    },
    anotherUnnamed: {
      label: 'Руководит другой, имени нет',
      description: 'Имени open-polis не знает, написать можно.',
      params: {},
      data: { invitation: false, contact: 'open', nick: '0_aliya' },
    },
    anotherNoNick: {
      label: 'Руководит другой, ника нет',
      description: 'Чужого приглашения нет, написать нельзя.',
      params: {},
      data: { invitation: false, leader: 'Алия', contact: 'noNick' },
    },
    anotherLater: {
      label: 'Руководит другой, написать нельзя',
      description: 'open-users молчит.',
      params: {},
      data: { invitation: false, leader: 'Алия', contact: 'later' },
    },
  },
});
