import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { PolisErrors } from '../../../polis/contract';
import {
  AcceptGoalUcDef as ExternalAcceptGoalUcDef,
  GetProjectUcDef,
  ProjectErrors,
} from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';

const { projectId, words, basis } = ExternalAcceptGoalUcDef.input.entries;

export const AcceptGoalUcDef = UseCaseDef.define({
  name: 'acceptGoal',
  label: 'Принять цель',
  description:
    'Тот, кого назвал open-polis, принимает сданную цель внутри проекта насовсем: откатить нельзя. Говорит, кто проверил — заказчик или мы сами. Записывает open-polis, слова видят все.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canAcceptGoal,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    projectId,
    words,
    basis,
  }),
  output: ExternalAcceptGoalUcDef.output,
  errors: [
    CompanyErrors.NOT_SENT,
    PolisErrors.NOT_FOUND,
    PolisErrors.OWNER_APP_OTHER,
    ProjectErrors.NOT_FOUND,
    ProjectErrors.CLOSED,
    ProjectErrors.NOT_NESTED,
    ProjectErrors.INSIDE_OPEN,
    ProjectErrors.GOAL_WRONG_STATE,
    ProjectErrors.CUSTOMER_ABSENT,
    ProjectErrors.ACCEPTOR_DECIDES,
  ],
  emits: [],
  calls: [GetProjectUcDef, ExternalAcceptGoalUcDef],
});
