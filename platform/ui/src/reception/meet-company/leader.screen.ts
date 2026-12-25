import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import { ContactPage, leaderExamples } from '../shared/contact-page';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
import { WorkContactScreenDef } from './work-contact.screen';

/**
 * «Руководитель»: личное приглашение и контакты. Не написал о себе —
 * имя и ник.
 */
export const LeaderScreenDef = ScreenDef.define({
  name: 'leader',
  label: 'Руководитель',
  description: 'Кто руководит компанией, его приглашение и как ему написать.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef, GetCompanyTextsUcDef],
  data: ContactPage,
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
  examples: leaderExamples,
});
