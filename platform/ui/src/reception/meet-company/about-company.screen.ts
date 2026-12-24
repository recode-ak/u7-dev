import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { CompanyCard } from '../shared/company-card';
import { LeaderScreenDef } from './leader.screen';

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
    leader: {
      label: 'Руководитель',
      description: 'Приглашение руководителя и как ему написать.',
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
