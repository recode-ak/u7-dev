import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../../projects/see-projects/project-card.screen';
import { CompanyCard } from '../shared/company-card';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';
import { WorkContactScreenDef } from './work-contact.screen';

const VOICE_PATH =
  'Сделай для компании дело, результат которого приняли, и будь готов отвечать за общие решения.';

/** «О компании»: всё, что компания записала о себе в open-polis. */
export const AboutCompanyScreenDef = ScreenDef.define({
  name: 'aboutCompany',
  label: 'О компании',
  description:
    'Чем занимается компания, кто в ней и как получают голос в общих решениях.',
  reads: [GetPolisUcDef],
  data: v.object({
    company: v.pipe(
      v.optional(CompanyCard),
      v.description('Компания; нет — сейчас не прочитать'),
    ),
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
    leader: {
      label: 'Руководитель',
      description: 'Кто руководит и как с ним связаться.',
      to: (): readonly AnyScreenDef[] => [LeaderScreenDef],
    },
  },
  examples: {
    alone: {
      label: 'В компании один человек',
      description: 'Записано всё.',
      params: {},
      data: {
        company: {
          name: 'u7-dev',
          description: 'Делаем приложения для компаний Уральска.',
          leader: 'Нурболат',
          voicePath: VOICE_PATH,
          members: 1,
          names: ['Нурболат'],
          more: 0,
        },
      },
    },
    crowded: {
      label: 'Названы не все',
      description: 'Людей больше, чем имён в списке.',
      params: {},
      data: {
        company: {
          name: 'u7-dev',
          leader: 'Нурболат',
          members: 12,
          names: ['Нурболат', 'Нурлан'],
          more: 10,
        },
      },
    },
    bare: {
      label: 'Известно мало',
      description: 'Ни описания, ни пути к голосу, ни имён.',
      params: {},
      data: { company: { name: 'u7-dev', members: 5, names: [], more: 0 } },
    },
    silent: {
      label: 'open-polis молчит',
      description: 'Сведений нет, руководителю написать можно.',
      params: {},
      data: {},
    },
  },
});
