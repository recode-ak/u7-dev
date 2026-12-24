import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { LeaderScreenDef } from './leader.screen';

/** «Помощь»: что умеет бот и что он хранит о человеке. Ничего не читает. */
export const HelpScreenDef = ScreenDef.define({
  name: 'help',
  label: 'Помощь',
  description:
    'Что умеет бот, как им пользоваться, что он хранит о человеке и кого спросить.',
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
