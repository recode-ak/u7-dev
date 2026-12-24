import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { CompanySummary } from '../shared/company-summary';
import { AboutCompanyScreenDef } from './about-company.screen';
import { HaveTaskScreenDef } from './have-task.screen';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';
import { WorkWithUsScreenDef } from './work-with-us.screen';

const COMPANY = {
  name: 'u7-dev',
  leader: 'Нурболат',
  members: 1,
  place: 'none',
} as const;

/** «Приёмная»: коротко о компании и вход на все страницы о ней. */
export const LobbyScreenDef = ScreenDef.define({
  name: 'lobby',
  label: 'Приёмная',
  description: 'Коротко о компании и вход на страницы о ней.',
  reads: [GetPolisUcDef],
  data: v.object({
    company: v.pipe(
      v.optional(CompanySummary),
      v.description('Сведения о компании; нет — сейчас не прочитать'),
    ),
  }),
  actions: {
    about: {
      label: 'О компании',
      description: 'Чем занимается компания, кто в ней и как получают голос.',
      to: (): readonly AnyScreenDef[] => [AboutCompanyScreenDef],
    },
    task: {
      label: 'Хочу заказать',
      description: 'Тому, кому нужна работа компании.',
      to: (): readonly AnyScreenDef[] => [HaveTaskScreenDef],
    },
    work: {
      label: 'Работать у нас',
      description: 'Тому, кто хочет работать в компании.',
      to: (): readonly AnyScreenDef[] => [WorkWithUsScreenDef],
    },
    howWeWork: {
      label: 'Как мы работаем',
      description: 'Работа частями и оплата.',
      to: (): readonly AnyScreenDef[] => [HowWeWorkScreenDef],
    },
    leader: {
      label: 'Руководитель',
      description: 'Приглашение руководителя и как ему написать.',
      to: (): readonly AnyScreenDef[] => [LeaderScreenDef],
    },
  },
  examples: {
    outsider: {
      label: 'Не состоит в компании',
      description: 'Компанию смотрит посторонний.',
      params: {},
      data: { company: COMPANY },
    },
    leader: {
      label: 'Руководитель',
      description: 'Компанию смотрит её руководитель.',
      params: {},
      data: { company: { ...COMPANY, members: 2, place: 'leader' } },
    },
    member: {
      label: 'Член компании',
      description: 'Компанию смотрит её член.',
      params: {},
      data: { company: { ...COMPANY, members: 5, place: 'member' } },
    },
    bareCompany: {
      label: 'О компании известно мало',
      description: 'Имени руководителя open-polis не знает.',
      params: {},
      data: { company: { name: 'u7-dev', members: 21, place: 'none' } },
    },
    companySilent: {
      label: 'Сведений о компании нет',
      description: 'open-polis молчит или компании в нём нет.',
      params: {},
      data: {},
    },
  },
});
