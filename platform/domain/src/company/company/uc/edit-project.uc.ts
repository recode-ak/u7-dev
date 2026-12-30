import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef, PolisErrors } from '../../../polis/contract';
import {
  ChangeProjectUcDef,
  GetProjectUcDef,
  ProjectErrors,
} from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';
import { fitsName, fitsResult } from '../text-limits';

const { projectId, name, result, customer, due, reason } =
  ChangeProjectUcDef.input.entries;

export const EditProjectUcDef = UseCaseDef.define({
  name: 'editProject',
  label: 'Изменить проект',
  description:
    'Координатор или тот, кто ведёт проект, меняет в нём имя, результат, заказчика или срок; чего не назвать, то прежнее, null снимает заказчика или срок. Перенести или снять срок — только с причиной, остальное можно и без неё. Записывает open-polis, прежнее остаётся в его истории.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canEditProject,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    projectId,
    name: v.pipe(name, fitsName()),
    result: v.pipe(result, fitsResult()),
    customer,
    due,
    reason,
  }),
  output: ChangeProjectUcDef.output,
  errors: [
    CompanyErrors.NOT_SENT,
    PolisErrors.NOT_FOUND,
    PolisErrors.OWNER_APP_OTHER,
    ProjectErrors.NOT_FOUND,
    ProjectErrors.CLOSED,
    ProjectErrors.INSIDE_GOAL,
    ProjectErrors.NOT_NESTED,
    ProjectErrors.GOAL_WRONG_STATE,
    ProjectErrors.NAME_TAKEN,
    ProjectErrors.NOTHING_CHANGED,
    ProjectErrors.REASON_REQUIRED,
    ProjectErrors.BY_PERSON_ONLY,
  ],
  emits: [],
  calls: [GetPolisUcDef, GetProjectUcDef, ChangeProjectUcDef],
});
