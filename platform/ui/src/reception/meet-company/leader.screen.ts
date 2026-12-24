import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { ScreenDef } from 'dmg-ui';
import * as v from 'valibot';

// С цифры ник не начинается: в примерах — заведомо ничей.
const URL = 'https://t.me/0_nurbolat';

/**
 * «Руководитель»: личное приглашение и кнопка в переписку. Приглашение
 * написано одним человеком: руководит другой — текста нет, кнопка есть.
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
    url: v.pipe(
      v.optional(v.string()),
      v.description('Адрес переписки в Telegram; нет — написать нельзя'),
    ),
  }),
  actions: {
    write: {
      label: 'Написать',
      description: 'Открывает личную переписку с руководителем в Telegram.',
      link: 'url',
    },
  },
  examples: {
    author: {
      label: 'Руководит автор приглашения',
      description: 'Приглашение и кнопка.',
      params: {},
      data: {
        invitation: true,
        leader: 'Нурболат',
        contact: 'open',
        url: URL,
      },
    },
    noNick: {
      label: 'Ника нет',
      description: 'Приглашение есть, написать нельзя.',
      params: {},
      data: { invitation: true, leader: 'Нурболат', contact: 'noNick' },
    },
    silent: {
      label: 'Сервис молчит',
      description: 'Кто руководит или его ник, сейчас не узнать.',
      params: {},
      data: { invitation: true, contact: 'later' },
    },
    another: {
      label: 'Руководит другой человек',
      description: 'Чужого приглашения нет, кнопка есть.',
      params: {},
      data: {
        invitation: false,
        leader: 'Алия',
        contact: 'open',
        url: 'https://t.me/0_aliya',
      },
    },
    anotherUnnamed: {
      label: 'Руководит другой, имени нет',
      description: 'Имени open-polis не знает, написать можно.',
      params: {},
      data: { invitation: false, contact: 'open', url: 'https://t.me/0_aliya' },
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
