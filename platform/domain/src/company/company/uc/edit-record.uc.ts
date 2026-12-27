import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import {
  DescribePolisUcDef,
  GetPolisUcDef,
  PolisErrors,
  SetVoicePathUcDef,
} from '../../../polis/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyRecord } from '../company.parts';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';
import { fitsRecord } from '../text-limits';

export const EditRecordUcDef = UseCaseDef.define({
  name: 'editRecord',
  label: 'Изменить запись о компании',
  description:
    'Руководитель меняет описание компании или слова о том, как у нас получают Голос. Записывает open-polis, прежнее остаётся в его истории.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canEditTexts,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    part: CompanyRecord,
    text: v.pipe(
      // Наш предел — раньше предела open-polis: отказ называет его.
      v.string(),
      v.description('Новый текст'),
      fitsRecord(),
      DescribePolisUcDef.input.entries.description,
    ),
  }),
  output: v.object({}),
  errors: [
    CompanyErrors.NOT_SENT,
    PolisErrors.NOT_FOUND,
    PolisErrors.OWNER_APP_OTHER,
    PolisErrors.CLOSED,
    PolisErrors.DESCRIPTION_SAME,
    PolisErrors.VOICE_PATH_SAME,
  ],
  emits: [],
  calls: [GetPolisUcDef, DescribePolisUcDef, SetVoicePathUcDef],
});
