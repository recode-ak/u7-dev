import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import { HowWeWorkScreenDef } from '../meet-company/how-we-work.screen';
import { ContactCard, contactExamples } from './contact-card';

/** Контакты для заказчика; кто отвечает за заказы, может смениться отдельно. */
export const OrderContactScreenDef = ScreenDef.define({
  name: 'orderContact',
  label: 'Обсудить заказ',
  description: 'С кем говорить о заказе, ник и телефон.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef, GetCompanyTextsUcDef],
  data: ContactCard,
  actions: {
    howWeWork: {
      label: 'Как мы работаем',
      description: 'Работа частями и оплата.',
      to: (): readonly AnyScreenDef[] => [HowWeWorkScreenDef],
    },
  },
  examples: contactExamples,
});
