import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';

/** «Хочу заказать»: что рассказать о своём деле. Ничего не читает. */
export const HaveTaskScreenDef = ScreenDef.define({
  name: 'haveTask',
  label: 'Хочу заказать',
  description:
    'Заказчику: рассказать о задаче своими словами и чего ждать в ответ.',
  reads: [],
  data: v.object({}),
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
      label: 'Текст страницы',
      description: 'Данных нет: страница всем одна.',
      params: {},
      data: {},
    },
  },
});
