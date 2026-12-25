import {
  GetCompanyTextsUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
import { AboutCompanyScreenDef } from './about-company.screen';
import { WorkContactScreenDef } from './work-contact.screen';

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
    about: {
      label: 'О компании',
      description: 'Чем занимается компания и кто в ней.',
      to: (): readonly AnyScreenDef[] => [AboutCompanyScreenDef],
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
