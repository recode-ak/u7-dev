import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
import { WorkContactScreenDef } from './work-contact.screen';

/** «Помощь»: что умеет бот и что он хранит о человеке. Ничего не читает. */
export const HelpScreenDef = ScreenDef.define({
  name: 'help',
  label: 'Помощь',
  description:
    'Что умеет бот, как им пользоваться, что он хранит о человеке и кого спросить.',
  reads: [],
  data: v.object({}),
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
      description: 'Данных нет: страница всем одна.',
      params: {},
      data: {},
    },
  },
});
