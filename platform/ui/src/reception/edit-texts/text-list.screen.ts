import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { TextPartScreenDef } from './text-part.screen';

/** «Править тексты»: что из слов компании поменять. */
export const TextListScreenDef = ScreenDef.define({
  name: 'textList',
  label: 'Править тексты',
  description: 'Руководитель выбирает, что поменять в «Приёмной».',
  reads: [GetCompanyTextsUcDef],
  data: v.object({
    canEdit: v.pipe(
      v.boolean(),
      v.description('Руководитель ли это: нет — менять нечего'),
    ),
  }),
  actions: {
    invitation: {
      label: 'Приглашение',
      description: 'Личное приглашение на странице «Руководитель».',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    phone: {
      label: 'Телефон',
      description: 'Номер на страницах «Руководитель» и «Хочу заказать».',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    replyTime: {
      label: 'Срок ответа',
      description: 'Как скоро отвечает руководитель.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    order: {
      label: 'Хочу заказать',
      description: 'Текст страницы для заказчика.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    work: {
      label: 'Работать у нас',
      description: 'Текст страницы для того, кто ищет работу.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    howWeWork: {
      label: 'Как мы работаем',
      description: 'Текст о работе частями и оплате.',
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
  },
  examples: {
    leaderEdits: {
      label: 'Руководитель',
      description: 'Можно выбрать любую часть.',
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
