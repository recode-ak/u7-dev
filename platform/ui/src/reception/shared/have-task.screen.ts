import {
  GetCompanyTextsUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../../projects/shared/project-card.screen';
import { AboutCompanyScreenDef } from '../meet-company/about-company.screen';
import { HowWeWorkScreenDef } from '../meet-company/how-we-work.screen';
import { OrderContactScreenDef } from './order-contact.screen';

/** «Хочу заказать»: с чем приходят и куда идти дальше. */
export const HaveTaskScreenDef = ScreenDef.define({
  name: 'haveTask',
  label: 'Хочу заказать',
  description: 'Заказчику: с какими задачами приходят и где узнать остальное.',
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
    howWeWork: {
      label: 'Как мы работаем',
      description: 'Работа частями и оплата.',
      to: (): readonly AnyScreenDef[] => [HowWeWorkScreenDef],
    },
    projects: {
      label: 'Проекты',
      description: 'Чем компания занята сейчас.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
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
      data: { text: STARTING_TEXTS.order },
    },
  },
});
