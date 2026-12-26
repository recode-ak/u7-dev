import {
  CompanyPart,
  EditTextUcDef,
  GetCompanyTextsUcDef,
  RestoreTextUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { type AnyScreenDef, fieldMarked, fieldShow, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';

/** Одна часть «Приёмной»: текст, как его видят люди, и его правка. */
export const TextPartScreenDef = ScreenDef.define({
  name: 'textPart',
  label: 'Текст',
  description: 'Руководитель смотрит текст, меняет его или возвращает прежний.',
  params: v.strictObject({ part: CompanyPart }),
  reads: [GetCompanyTextsUcDef],
  data: v.object({
    part: CompanyPart,
    text: v.pipe(
      v.optional(v.string()),
      v.description('Текст, как его видят люди; нет — не заполнен'),
    ),
    nickBelow: v.pipe(
      v.boolean(),
      v.description('Ставит ли бот под этим текстом ник руководителя сам'),
    ),
    restorable: v.pipe(v.boolean(), v.description('Есть ли прежний текст')),
    canEdit: v.pipe(v.boolean(), v.description('Руководитель ли это')),
  }),
  actions: {
    edit: {
      label: 'Изменить',
      description: 'Новый текст одним сообщением; люди видят его сразу.',
      uc: EditTextUcDef,
      fields: [
        {
          name: 'text',
          meaning: {
            label: 'Новый текст',
            hint: 'Пришли новый текст одним сообщением. Жирный, курсив и ссылки сделай прямо в Telegram — люди увидят так же. Длинный текст Telegram разобьёт на части, и люди увидят только последнюю.',
          },
          show: [fieldShow({ label: false }), fieldMarked()],
        },
      ],
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
    restore: {
      label: 'Вернуть прежний',
      description: 'Меняет текст и прежний местами.',
      uc: RestoreTextUcDef,
      to: (): readonly AnyScreenDef[] => [TextPartScreenDef],
    },
  },
  notes: {
    edited: {
      label: 'Готово, люди уже видят новый текст.',
      description: 'Новый текст записан.',
    },
    restored: {
      label: 'Готово, вернул как было.',
      description: 'Прежний текст снова на месте.',
    },
  },
  examples: {
    page: {
      label: 'Страница, которую уже правили',
      description: 'Можно изменить и вернуть прежний.',
      params: { part: 'order' },
      data: {
        part: 'order',
        text: STARTING_TEXTS.order,
        nickBelow: false,
        restorable: true,
        canEdit: true,
      },
    },
    starting: {
      label: 'Контакты ещё не писали',
      description: 'Ник под текстом ставит бот; возвращать нечего.',
      params: { part: 'orderContact' },
      data: {
        part: 'orderContact',
        text: STARTING_TEXTS.orderContact,
        nickBelow: true,
        restorable: false,
        canEdit: true,
      },
    },
    empty: {
      label: 'Новый руководитель о себе не написал',
      description: 'Возвращать нечего: только «Изменить».',
      params: { part: 'invitation' },
      data: {
        part: 'invitation',
        nickBelow: true,
        restorable: false,
        canEdit: true,
      },
    },
    closed: {
      label: 'Уже не руководитель',
      description: 'Кнопок нет.',
      params: { part: 'work' },
      data: {
        part: 'work',
        text: STARTING_TEXTS.work,
        nickBelow: false,
        restorable: true,
        canEdit: false,
      },
    },
  },
});
