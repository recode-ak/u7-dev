import { allowAll, F, UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef } from '../../../polis/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyState } from '../company.state';

/** Открыто и гостю: он спрашивает про себя, ответ — «нельзя». */
export const GetProjectRightsUcDef = UseCaseDef.define({
  name: 'getProjectRights',
  label: 'Права на проекты',
  description:
    'Что вызывающему можно делать с проектами компании. open-polis молчит — ничего нельзя.',
  type: 'query',
  aggregate: CompanyArDef,
  callers: ['guest', 'user', 'system'],
  visible: true,
  policy: allowAll,
  input: v.object({ companyId: CompanyState.entries.uuid }),
  output: v.object({ canStart: F.boolean('Может ли заводить проекты') }),
  errors: [],
  calls: [GetPolisUcDef],
});
