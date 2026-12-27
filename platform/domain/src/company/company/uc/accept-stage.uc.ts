import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef, PolisErrors } from '../../../polis/contract';
import {
  AcceptStageUcDef as ExternalAcceptStageUcDef,
  GetProjectUcDef,
  ProjectErrors,
} from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';

const { projectId, stage, words, basis } =
  ExternalAcceptStageUcDef.input.entries;

export const AcceptStageUcDef = UseCaseDef.define({
  name: 'acceptStage',
  label: 'Принять стадию',
  description:
    'Принимающий, а не назван — координатор, принимает сданную стадию насовсем: откатить нельзя. Говорит, кто проверил — заказчик или мы сами. Записывает open-polis, слова видят все.',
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
    basis,
  }),
  output: ExternalAcceptStageUcDef.output,
  errors: [
    CompanyErrors.NOT_SENT,
    PolisErrors.NOT_FOUND,
    PolisErrors.OWNER_APP_OTHER,
    ProjectErrors.NOT_FOUND,
    ProjectErrors.CLOSED,
    ProjectErrors.STAGE_NOT_FOUND,
    ProjectErrors.STAGE_WRONG_STATE,
    ProjectErrors.CUSTOMER_ABSENT,
    ProjectErrors.ACCEPTOR_DECIDES,
  ],
  emits: [],
  calls: [GetPolisUcDef, GetProjectUcDef, ExternalAcceptStageUcDef],
});
