import {
  GetCompanyTextsUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { LeaderScreenDef } from './leader.screen';

/** «Как мы работаем»: небольшими частями и как за это платят. */
export const HowWeWorkScreenDef = ScreenDef.define({
  name: 'howWeWork',
  label: 'Как мы работаем',
  description:
    'Работа небольшими частями, оплата и когда договариваются о сумме.',
  reads: [GetCompanyTextsUcDef],
  data: v.object({
    text: v.pipe(v.string(), v.description('Текст страницы')),
  }),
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
      description: 'Правок не было: начальный текст.',
      params: {},
      data: { text: STARTING_TEXTS.howWeWork },
    },
  },
});
