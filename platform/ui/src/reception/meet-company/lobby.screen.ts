import {
  CompanyPart,
  GetCompanyTextsUcDef,
} from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { TextListScreenDef } from '../edit-texts/text-list.screen';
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
  reads: [GetPolisUcDef, GetCompanyTextsUcDef],
  data: v.object({
    company: v.pipe(
      v.optional(CompanySummary),
      v.description('Сведения о компании; нет — сейчас не прочитать'),
    ),
    unwritten: v.pipe(
      v.array(CompanyPart),
      v.description('Чего руководитель о себе не написал; прочим — пусто'),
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
    editTexts: {
      label: 'Править тексты',
      description: 'Только руководителю: поменять слова бота о компании.',
      to: (): readonly AnyScreenDef[] => [TextListScreenDef],
    },
  },
  examples: {
    outsider: {
      label: 'Не состоит в компании',
      description: 'Компанию смотрит посторонний.',
      params: {},
      data: { company: COMPANY, unwritten: [] },
    },
    leader: {
      label: 'Руководитель',
      description: 'Компанию смотрит её руководитель.',
      params: {},
      data: {
        company: { ...COMPANY, members: 2, place: 'leader' },
        unwritten: [],
      },
    },
    newLeader: {
      label: 'Руководитель ещё ничего о себе не написал',
      description: 'Бот предлагает заполнить.',
      params: {},
      data: {
        company: { ...COMPANY, place: 'leader' },
        unwritten: ['invitation', 'phone', 'replyTime'],
      },
    },
    member: {
      label: 'Член компании',
      description: 'Компанию смотрит её член.',
      params: {},
      data: {
        company: { ...COMPANY, members: 5, place: 'member' },
        unwritten: [],
      },
    },
    bareCompany: {
      label: 'О компании известно мало',
      description: 'Имени руководителя open-polis не знает.',
      params: {},
      data: {
        company: { name: 'u7-dev', members: 21, place: 'none' },
        unwritten: [],
      },
    },
    companySilent: {
      label: 'Сведений о компании нет',
      description: 'open-polis молчит или компании в нём нет.',
      params: {},
      data: { unwritten: [] },
    },
  },
});
