import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef, PolisErrors } from '../../../polis/contract';
import {
  ReturnStageUcDef as ExternalReturnStageUcDef,
  GetProjectUcDef,
  ProjectErrors,
} from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';

const { projectId, stage, words } = ExternalReturnStageUcDef.input.entries;

export const ReturnStageUcDef = UseCaseDef.define({
  name: 'returnStage',
  label: 'Вернуть стадию',
  description:
    'Координатор возвращает сданную стадию с замечанием: она снова в работе. Записывает open-polis, слова видят все.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canAcceptStage,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    projectId,
    stage,
    words,
  }),
  output: ExternalReturnStageUcDef.output,
  errors: [
    CompanyErrors.PROJECT_NOT_SENT,
    PolisErrors.NOT_FOUND,
    ProjectErrors.NOT_FOUND,
    ProjectErrors.CLOSED,
    ProjectErrors.STAGE_NOT_FOUND,
    ProjectErrors.STAGE_WRONG_STATE,
  ],
  emits: [],
  calls: [GetPolisUcDef, GetProjectUcDef, ExternalReturnStageUcDef],
});
