import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
import { WorkContactScreenDef } from './work-contact.screen';

/** «Помощь»: что умеет бот и что он хранит о человеке; своим — и о задачах. */
export const HelpScreenDef = ScreenDef.define({
  name: 'help',
  label: 'Помощь',
  description:
    'Что умеет бот, как им пользоваться, что он хранит о человеке и кого спросить; своим — как работать с задачами.',
  reads: [GetPolisUcDef],
  data: v.object({
    ours: v.pipe(
      v.boolean(),
      v.description(
        'Состоит ли человек в компании или этого не узнать: ему и о задачах',
      ),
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
    text: {
      label: 'Текст страницы',
      description: 'Посторонний: о задачах ни слова.',
      params: {},
      data: { ours: false },
    },
    ours: {
      label: 'Своему',
      description: 'Член компании: есть и о задачах.',
      params: {},
      data: { ours: true },
    },
  },
});
