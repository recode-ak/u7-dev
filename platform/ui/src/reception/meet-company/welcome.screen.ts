import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import {
  AuthoredTasksScreenDef,
  MyReportsScreenDef,
  MyTasksScreenDef,
} from 'open-polis/tasks-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../../projects/shared/project-card.screen';
import { CompanyCard } from '../shared/company-card';
import { HelpScreenDef } from './help.screen';
import { LobbyScreenDef } from './lobby.screen';

const COMPANY = {
  name: 'u7-dev',
  description: 'Делаем приложения для компаний Уральска. Живём как полис.',
} as const;

/**
 * «Старт»: чей это бот и куда пойти дальше. Имя — у субъекта беседы,
 * компания — из open-polis. Нет `company` — сведения сейчас не прочитать.
 */
export const WelcomeScreenDef = ScreenDef.define({
  name: 'welcome',
  label: 'Старт',
  description: 'Приветствие по имени, чей это бот и вход в разделы.',
  reads: [GetPolisUcDef],
  data: v.object({
    recognized: v.pipe(
      v.boolean(),
      v.description('Человека узнали; нет — о записи ни слова'),
    ),
    ours: v.pipe(
      v.boolean(),
      v.description(
        'Состоит ли человек в компании или этого не узнать: ему задачи и записи',
      ),
    ),
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя для приветствия; нет — человек не назвался'),
    ),
    company: v.pipe(
      v.optional(v.pick(CompanyCard, ['name', 'description'])),
      v.description('Имя и описание компании; нет — сейчас не прочитать'),
    ),
  }),
  actions: {
    lobby: {
      label: 'Приёмная',
      description: 'Всё о компании: страницы для заказчика и для специалиста.',
      to: (): readonly AnyScreenDef[] => [LobbyScreenDef],
    },
    projects: {
      label: 'Проекты',
      description: 'Чем компания занята и что уже сделано.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    tasks: {
      label: 'На мне',
      description: 'Задачи, которые делать мне или можно взять.',
      to: (): readonly AnyScreenDef[] => [MyTasksScreenDef],
    },
    authored: {
      label: 'Я поручил',
      description: 'Задачи, которые я поставил другим, и что с ними стало.',
      to: (): readonly AnyScreenDef[] => [AuthoredTasksScreenDef],
    },
    done: {
      label: 'Сделано мной',
      description: 'Что я сделал без поручения, и новая запись.',
      to: (): readonly AnyScreenDef[] => [MyReportsScreenDef],
    },
    help: {
      label: 'Помощь',
      description: 'Как пользоваться ботом и что он хранит о человеке.',
      to: (): readonly AnyScreenDef[] => [HelpScreenDef],
    },
  },
  examples: {
    ours: {
      label: 'Свой',
      description: 'Член компании: есть и задачи.',
      params: {},
      data: { recognized: true, ours: true, name: 'Нурлан', company: COMPANY },
    },
    newcomer: {
      label: 'Человека узнали',
      description: 'Всё открывается.',
      params: {},
      data: { recognized: true, ours: false, name: 'Сауле', company: COMPANY },
    },
    bareCompany: {
      label: 'Описания нет',
      description: 'Компания себя не описала.',
      params: {},
      data: {
        recognized: true,
        ours: false,
        name: 'Сауле',
        company: { name: 'u7-dev' },
      },
    },
    companySilent: {
      label: 'Сведений о компании нет',
      description: 'open-polis молчит или компании в нём нет.',
      params: {},
      data: { recognized: true, ours: false, name: 'Сауле' },
    },
    nameless: {
      label: 'Имени нет',
      description: 'Человек не назвался.',
      params: {},
      data: { recognized: true, ours: false },
    },
    unrecognized: {
      label: 'Человека не узнали',
      description: 'open-users молчит, в копии человека нет.',
      params: {},
      data: { recognized: false, ours: false, company: COMPANY },
    },
    allSilent: {
      label: 'Не открывается ничего',
      description: 'Молчат оба сервиса, в копии человека нет.',
      params: {},
      data: { recognized: false, ours: false },
    },
  },
});
