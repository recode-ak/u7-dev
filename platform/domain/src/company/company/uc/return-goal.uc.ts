import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { PolisErrors } from '../../../polis/contract';
import {
  ReturnGoalUcDef as ExternalReturnGoalUcDef,
  GetProjectUcDef,
  ProjectErrors,
} from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';

const { projectId, words } = ExternalReturnGoalUcDef.input.entries;

export const ReturnGoalUcDef = UseCaseDef.define({
  name: 'returnGoal',
  label: 'Вернуть цель',
  description:
    'Тот, кого назвал open-polis, возвращает сданную цель с замечанием: она снова в работе. Записывает open-polis, слова видят все.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canAcceptGoal,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    projectId,
    words,
  }),
  output: ExternalReturnGoalUcDef.output,
  errors: [
    CompanyErrors.NOT_SENT,
    PolisErrors.NOT_FOUND,
    PolisErrors.OWNER_APP_OTHER,
    ProjectErrors.NOT_FOUND,
    ProjectErrors.CLOSED,
    ProjectErrors.NOT_NESTED,
    ProjectErrors.GOAL_WRONG_STATE,
    ProjectErrors.CUSTOMER_ABSENT,
    ProjectErrors.ACCEPTOR_DECIDES,
  ],
  emits: [],
  calls: [GetProjectUcDef, ExternalReturnGoalUcDef],
});
