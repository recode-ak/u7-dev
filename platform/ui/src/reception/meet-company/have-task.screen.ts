import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';

/** «Хочу заказать»: что рассказать о своём деле и кому написать. */
export const HaveTaskScreenDef = ScreenDef.define({
  name: 'haveTask',
  label: 'Хочу заказать',
  description:
    'Заказчику: рассказать о задаче своими словами и написать руководителю.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef],
  data: v.object({
    nick: v.pipe(
      v.optional(v.string()),
      v.description('Ник руководителя без @; нет — сейчас не написать'),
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
      label: 'Ник есть',
      description: 'Написать руководителю можно прямо отсюда.',
      params: {},
      // С цифры ник не начинается: заведомо ничей.
      data: { nick: '0_nurbolat' },
    },
    noNick: {
      label: 'Ника нет',
      description:
        'Ника нет или сервис молчит: зовём на страницу руководителя.',
      params: {},
      data: {},
    },
  },
});
