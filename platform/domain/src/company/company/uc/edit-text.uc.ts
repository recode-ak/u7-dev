import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef, PolisErrors } from '../../../polis/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyEvents } from '../company.events';
import { CompanyPart } from '../company.parts';
import { CompanyPolicy } from '../company.policy';
import { CompanyState, CompanyText } from '../company.state';

export const EditTextUcDef = UseCaseDef.define({
  name: 'editText',
  label: 'Изменить текст',
  description:
    'Руководитель записывает новый текст части «Приёмной»: люди видят его сразу.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canEditTexts,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    part: CompanyPart,
    text: CompanyText,
  }),
  output: v.object({}),
  errors: [CompanyErrors.BAD_PHONE, PolisErrors.NOT_FOUND],
  emits: [CompanyEvents.textEdited],
  calls: [GetPolisUcDef],
});
