import { StoryDef } from 'dmg-ui';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
// gen:imports

/** Дверь к контактам для соседних разделов: в «Приёмной» та же страница. */
export const DiscussOrderStoryDef = StoryDef.define({
  name: 'discussOrder',
  label: 'Обсудить заказ',
  description: 'Человек узнаёт, с кем говорить о заказе и как связаться.',
  callers: ['guest', 'user'],
  goal: 'чтобы с любой страницы дойти до живого человека',
  start: OrderContactScreenDef,
  screens: [
    OrderContactScreenDef,
    // gen:screens
  ],
  outcomes: {},
});
