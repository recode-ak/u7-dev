import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef, PolisErrors } from '../../../polis/contract';
import { CreateProjectUcDef, ProjectErrors } from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyErrors } from '../company.errors';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';
import { fitsName, fitsResult } from '../text-limits';

const { name, result, customer, due } = CreateProjectUcDef.input.entries;

export const StartProjectUcDef = UseCaseDef.define({
  name: 'startProject',
  label: 'Завести проект',
  description:
    'Координатор заводит проект компании в open-polis и ведёт его сам. Своей записи нет: проект хранит open-polis, его сразу видят все.',
  type: 'command',
  aggregate: CompanyArDef,
  callers: ['user'],
  visible: true,
  policy: CompanyPolicy.rules.canStartProject,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    name: v.pipe(name, fitsName()),
    result: v.pipe(result, fitsResult()),
    customer,
    due,
  }),
  output: CreateProjectUcDef.output,
  errors: [
    CompanyErrors.NOT_SENT,
    PolisErrors.NOT_FOUND,
    PolisErrors.OWNER_APP_OTHER,
    PolisErrors.OWNER_APP_ABSENT,
    PolisErrors.CLOSED,
    ProjectErrors.MANAGER_NOT_MEMBER,
    ProjectErrors.NAME_TAKEN,
    ProjectErrors.ID_TAKEN,
    ProjectErrors.OWN_POLIS_BUSY,
    ProjectErrors.OWN_POLIS_WRONG_KIND,
    ProjectErrors.OWN_POLIS_WRONG_PLACE,
    ProjectErrors.BY_PERSON_ONLY,
  ],
  emits: [],
  calls: [GetPolisUcDef, CreateProjectUcDef],
});
