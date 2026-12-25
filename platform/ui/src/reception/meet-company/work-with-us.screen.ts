import {
  GetCompanyTextsUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../../projects/see-projects/project-card.screen';
import { AboutCompanyScreenDef } from './about-company.screen';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { WorkContactScreenDef } from './work-contact.screen';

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
