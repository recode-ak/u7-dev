import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectCardScreenDef } from '../../projects/shared/project-card.screen';
import { TextListScreenDef } from '../edit-texts/text-list.screen';
import { HaveTaskScreenDef } from '../shared/have-task.screen';
import { AboutCompanyScreenDef } from './about-company.screen';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';
import { WorkWithUsScreenDef } from './work-with-us.screen';

/** «Приёмная»: с чего начать и вход на все страницы о компании. */
export const LobbyScreenDef = ScreenDef.define({
  name: 'lobby',
  label: 'Приёмная',
  description: 'С чего начать заказчику и тому, кто ищет работу.',
  reads: [GetPolisUcDef],
  data: v.object({
    canEdit: v.pipe(
      v.boolean(),
      v.description('Руководитель ли это: ему — правка текстов'),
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
    projects: {
      label: 'Проекты',
      description: 'Чем компания занята сейчас.',
      to: (): readonly AnyScreenDef[] => [ProjectCardScreenDef],
    },
    editTexts: {
      label: 'Править тексты',
      description: 'Только руководителю: поменять слова бота о компании.',
      to: (): readonly AnyScreenDef[] => [TextListScreenDef],
    },
  },
  examples: {
    visitor: {
      label: 'Любой человек',
      description: 'Страницы о компании.',
      params: {},
      data: { canEdit: false },
    },
    leader: {
      label: 'Руководитель',
      description: 'Ещё и правка текстов.',
      params: {},
      data: { canEdit: true },
    },
  },
});
