import { StoryDef } from 'dmg-ui';
import { HaveTaskScreenDef } from '../shared/have-task.screen';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
// gen:imports

/**
 * Дверь к заказу для соседних разделов: «Хочу заказать», с неё — контакты.
 * В «Приёмной» те же страницы.
 */
export const DiscussOrderStoryDef = StoryDef.define({
  name: 'discussOrder',
  label: 'Обсудить заказ',
  description:
    'Человек узнаёт, с чем приходят, с кем говорить о заказе и как связаться.',
  callers: ['guest', 'user'],
  goal: 'чтобы с любой страницы дойти до живого человека',
  start: HaveTaskScreenDef,
  screens: [
    HaveTaskScreenDef,
    OrderContactScreenDef,
    // gen:screens
  ],
  outcomes: {},
});
