import {
  CompanyRecord,
  EditRecordUcDef,
  GetCompanyTextsUcDef,
} from '@u7-dev/domain/company/contract';
import { GetPolisUcDef, PolisErrors } from '@u7-dev/domain/polis/contract';
import { CoreErrors } from 'dmg-core';
import { type AnyScreenDef, fieldShow, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';

/** Запись компании в open-polis: описание или слова о Голосе. */
export const CompanyRecordScreenDef = ScreenDef.define({
  name: 'companyRecord',
  label: 'Запись о компании',
  description:
    'Руководитель смотрит описание компании или слова о Голосе и меняет их.',
  params: v.strictObject({ part: CompanyRecord }),
  reads: [GetPolisUcDef, GetCompanyTextsUcDef],
  data: v.object({
    part: CompanyRecord,
    readable: v.pipe(
      v.boolean(),
      v.description('Прочитана ли компания; нет — open-polis молчит'),
    ),
    text: v.pipe(
      v.optional(v.string()),
      v.description('Текст сейчас; нет — не записан или не прочитан'),
    ),
    canEdit: v.pipe(v.boolean(), v.description('Руководитель ли это')),
  }),
  actions: {
    edit: {
      label: 'Изменить',
      description: 'Новый текст одним сообщением; люди видят его сразу.',
      uc: EditRecordUcDef,
      fields: [
        {
          name: 'text',
          meaning: {
            label: 'Новый текст',
            hint: 'Пришли новый текст одним сообщением, до 3000 знаков: длинный Telegram разобьёт на части, и люди увидят только последнюю. Оформления здесь нет: жирный и курсив станут обычными словами, звёздочки так и останутся, а от ссылки пропадёт адрес — пиши его прямо в тексте. Текст появится у людей сразу и навсегда останется в истории компании, даже если потом его заменить.',
          },
          show: [fieldShow({ label: false })],
        },
      ],
      to: (): readonly AnyScreenDef[] => [CompanyRecordScreenDef],
    },
  },
  catches: [
    PolisErrors.DESCRIPTION_SAME,
    PolisErrors.VOICE_PATH_SAME,
    CoreErrors.SERVICE_UNAVAILABLE,
  ],
  notes: {
    edited: {
      label: 'Готово, люди уже видят новый текст.',
      description: 'Новый текст записан.',
    },
    same: {
      label: 'Так уже и записано.',
      description: 'Новый текст не отличается от нынешнего.',
    },
    editUnknown: {
      label:
        'Не знаю, записалось ли. Если ниже нет нового текста, подожди полминуты и открой страницу снова.',
      description: 'open-polis не ответил: записан ли текст, неизвестно.',
    },
  },
  examples: {
    description: {
      label: 'Описание',
      description: 'Записано, руководитель может изменить.',
      params: { part: 'description' },
      data: {
        part: 'description',
        readable: true,
        text: 'Делаем приложения для компаний Уральска.',
        canEdit: true,
      },
    },
    empty: {
      label: 'Слов о Голосе ещё нет',
      description: 'Можно написать.',
      params: { part: 'voicePath' },
      data: { part: 'voicePath', readable: true, canEdit: true },
    },
    closed: {
      label: 'Уже не руководитель',
      description: 'Кнопки нет.',
      params: { part: 'voicePath' },
      data: {
        part: 'voicePath',
        readable: true,
        text: 'Сделай для компании дело, результат которого приняли.',
        canEdit: false,
      },
    },
    emptyClosed: {
      label: 'Пусто, и не руководитель',
      description: 'Писать не зовём.',
      params: { part: 'voicePath' },
      data: { part: 'voicePath', readable: true, canEdit: false },
    },
    silent: {
      label: 'open-polis молчит',
      description: 'Текста не видно, менять нельзя.',
      params: { part: 'description' },
      data: { part: 'description', readable: false, canEdit: false },
    },
  },
});
