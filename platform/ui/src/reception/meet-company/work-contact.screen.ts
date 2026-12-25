import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import { ContactPage, workContactExamples } from '../shared/contact-page';
import { AboutCompanyScreenDef } from './about-company.screen';

/** Контакты для того, кто ищет работу; кто отвечает, может смениться отдельно. */
export const WorkContactScreenDef = ScreenDef.define({
  name: 'workContact',
  label: 'Обсудить работу',
  description: 'С кем говорить о работе у нас, и как с ним связаться.',
  reads: [GetPolisUcDef, GetUsersByIdsUcDef, GetCompanyTextsUcDef],
  data: ContactPage,
  actions: {
    about: {
      label: 'О компании',
      description: 'Чем занимается компания и кто в ней.',
      to: (): readonly AnyScreenDef[] => [AboutCompanyScreenDef],
    },
  },
  examples: workContactExamples,
});
