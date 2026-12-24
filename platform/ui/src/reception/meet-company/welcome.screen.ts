import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { CompanySummary } from '../shared/company-summary';
import { AboutCompanyScreenDef } from './about-company.screen';
import { HaveTaskScreenDef } from './have-task.screen';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';
import { MyRecordScreenDef } from './my-record.screen';
import { WorkWithUsScreenDef } from './work-with-us.screen';

const COMPANY = {
  name: 'u7-dev',
  description: 'Делаем приложения для компаний Уральска. Живём как полис.',
  leader: 'Нурболат',
  members: 1,
  place: 'none',
} as const;

/**
 * «Старт»: кто мы, куда пойти дальше и что человек записан. Имя — у субъекта
 * беседы, компания — из open-polis. Нет `company` — сведения сейчас не прочитать.
 */
export const WelcomeScreenDef = ScreenDef.define({
  name: 'welcome',
  label: 'Старт',
  description:
    'Приветствие по имени, рассказ о компании и вход на страницы раздела.',
  reads: [GetPolisUcDef],
  data: v.object({
    recognized: v.pipe(
      v.boolean(),
      v.description('Человека узнали; нет — о записи ни слова'),
    ),
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя для приветствия; нет — человек не назвался'),
    ),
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
    record: {
      label: 'Что обо мне записано',
      description: 'Своя запись; видна тому, кого узнали.',
      to: (): readonly AnyScreenDef[] => [MyRecordScreenDef],
    },
  },
  examples: {
    newcomer: {
      label: 'Не состоит в компании',
      description: 'Всё открывается, человек в компании не состоит.',
      params: {},
      data: {
        recognized: true,
        name: 'Сауле',
        company: COMPANY,
      },
    },
    leader: {
      label: 'Руководитель',
      description: 'Компанию смотрит её руководитель.',
      params: {},
      data: {
        recognized: true,
        name: 'Нурболат',
        company: { ...COMPANY, members: 2, place: 'leader' },
      },
    },
    member: {
      label: 'Член компании',
      description: 'Компанию смотрит её член.',
      params: {},
      data: {
        recognized: true,
        name: 'Нурлан',
        company: { ...COMPANY, members: 5, place: 'member' },
      },
    },
    bareCompany: {
      label: 'О компании известно мало',
      description: 'Описания нет, имени руководителя open-polis не знает.',
      params: {},
      data: {
        recognized: true,
        name: 'Сауле',
        company: { name: 'u7-dev', members: 21, place: 'none' },
      },
    },
    companySilent: {
      label: 'Сведений о компании нет',
      description: 'open-polis молчит или компании в нём нет.',
      params: {},
      data: { recognized: true, name: 'Сауле' },
    },
    nameless: {
      label: 'Имени нет',
      description: 'Человек не назвался.',
      params: {},
      data: { recognized: true },
    },
    unrecognized: {
      label: 'Человека не узнали',
      description: 'open-users молчит, в копии человека нет.',
      params: {},
      data: { recognized: false, company: COMPANY },
    },
    allSilent: {
      label: 'Не открывается ничего',
      description: 'Молчат оба сервиса, в копии человека нет.',
      params: {},
      data: { recognized: false },
    },
  },
});
