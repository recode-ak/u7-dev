import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { CompanyRecordScreenDef } from './company-record.screen';
import { TextPartScreenDef } from './text-part.screen';

/** «Править тексты»: что из слов компании поменять. */
export const TextListScreenDef = ScreenDef.define({
  name: 'textList',
  label: 'Править тексты',
  description: 'Руководитель выбирает, что из слов о компании поменять.',
  reads: [GetCompanyTextsUcDef],
  data: v.object({
    canEdit: v.pipe(
      v.boolean(),
      v.description('Руководитель ли это: нет — менять нечего'),
    ),
  }),
  actions: {
    invitation: {
      label: 'Руководитель',
      description: 'Личное приглашение и контакты руководителя.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    order: {
      label: 'Хочу заказать',
      description: 'Текст страницы для заказчика.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    orderContact: {
      label: 'Обсудить заказ',
      description: 'Кто отвечает за заказы и как с ним связаться.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    work: {
      label: 'Работать у нас',
      description: 'Текст страницы для того, кто ищет работу.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    workContact: {
      label: 'Обсудить работу',
      description: 'Кто расскажет о работе у нас и как с ним связаться.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    howWeWork: {
      label: 'Как мы работаем',
      description: 'Текст о работе частями и оплате.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    description: {
      label: 'Описание компании',
      description: 'Чем занята компания: «Старт» и «О компании».',
      to: (): readonly AnyScreenDef[] => [CompanyRecordScreenDef],
    },
    voicePath: {
      label: 'Слова о Голосе',
      description: 'Как у нас получают Голос: «О компании».',
      to: (): readonly AnyScreenDef[] => [CompanyRecordScreenDef],
    },
  },
  examples: {
    leaderEdits: {
      label: 'Руководитель',
      description: 'Можно выбрать любой текст.',
      params: {},
      data: { canEdit: true },
    },
    notLeader: {
      label: 'Уже не руководитель',
      description: 'Руководитель сменился, или open-polis молчит.',
      params: {},
      data: { canEdit: false },
    },
  },
});
