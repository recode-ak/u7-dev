import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import { ContactCard, contactExamples } from '../shared/contact-card';
import { AboutCompanyScreenDef } from './about-company.screen';

/** Контакты для того, кто ищет работу; кто отвечает, может смениться отдельно. */
export const WorkContactScreenDef = ScreenDef.define({
  name: 'workContact',
  label: 'Обсудить работу',
  description: 'С кем говорить о работе у нас, ник и телефон.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef, GetCompanyTextsUcDef],
  data: ContactCard,
  actions: {
    about: {
      label: 'О компании',
      description: 'Чем занимается компания и кто в ней.',
      to: (): readonly AnyScreenDef[] => [AboutCompanyScreenDef],
    },
  },
  examples: contactExamples,
});
