import { UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef, PolisErrors } from '../../../polis/contract';
import { CreateProjectUcDef, ProjectErrors } from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyPolicy } from '../company.policy';
import { CompanyState } from '../company.state';

const { name, result, customer, due } = CreateProjectUcDef.input.entries;

/** Длиннее имя не помещается на кнопку списка. */
const NAME_MAX = 60;
/** Проект целиком — одно сообщение. */
const RESULT_MAX = 1000;

const upTo = (max: number) => (text: string) => text.length <= max;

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
    name: v.pipe(
      name,
      v.check(upTo(NAME_MAX), `Слишком длинно: можно до ${NAME_MAX} знаков`),
    ),
    result: v.pipe(
      result,
      v.check(
        upTo(RESULT_MAX),
        `Слишком длинно: можно до ${RESULT_MAX} знаков`,
      ),
    ),
    customer,
    due,
  }),
  output: CreateProjectUcDef.output,
  errors: [
    PolisErrors.NOT_FOUND,
    ProjectErrors.MANAGER_NOT_MEMBER,
    ProjectErrors.NAME_TAKEN,
  ],
  emits: [],
  calls: [GetPolisUcDef, CreateProjectUcDef],
});
