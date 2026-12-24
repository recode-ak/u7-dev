import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { LeaderScreenDef } from './leader.screen';

/** «Как мы работаем»: небольшими частями и как за это платят. Ничего не читает. */
export const HowWeWorkScreenDef = ScreenDef.define({
  name: 'howWeWork',
  label: 'Как мы работаем',
  description:
    'Работа небольшими частями, оплата и когда договариваются о сумме.',
  reads: [],
  data: v.object({}),
  actions: {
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
