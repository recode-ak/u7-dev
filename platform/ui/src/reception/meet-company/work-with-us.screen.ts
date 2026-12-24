import {
  GetCompanyTextsUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { AboutCompanyScreenDef } from './about-company.screen';
import { LeaderScreenDef } from './leader.screen';

/** «Работать у нас»: кого зовём и что написать о себе. */
export const WorkWithUsScreenDef = ScreenDef.define({
  name: 'workWithUs',
  label: 'Работать у нас',
  description:
    'Тому, кто ищет работу: нужен ли опыт, как здесь работают и что написать о себе.',
  reads: [GetCompanyTextsUcDef],
  data: v.object({
    text: v.pipe(v.string(), v.description('Текст страницы')),
  }),
  actions: {
    about: {
      label: 'О компании',
      description: 'Кто в компании и как здесь получают голос.',
      to: (): readonly AnyScreenDef[] => [AboutCompanyScreenDef],
    },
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
      data: { text: STARTING_TEXTS.work },
    },
  },
});
