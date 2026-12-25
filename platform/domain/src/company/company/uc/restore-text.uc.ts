import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef, PolisErrors } from '../../../polis/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyEvents } from '../company.events';
import { CompanyPart } from '../company.parts';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';

export const RestoreTextUcDef = UseCaseDef.define({
  name: 'restoreText',
  label: 'Вернуть прежний текст',
  description:
    'Руководитель меняет местами текст части и прежний: повтор возвращает как было.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canEditTexts,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    part: CompanyPart,
  }),
  output: v.object({}),
  errors: [CompanyErrors.NOTHING_TO_RESTORE, PolisErrors.NOT_FOUND],
  emits: [CompanyEvents.textRestored],
  calls: [GetPolisUcDef],
});
