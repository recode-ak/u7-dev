import { allowAll, F, UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef } from '../../../polis/contract';
import { GetProjectUcDef } from '../../../projects/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyState } from '../company.state';

/** Открыто и гостю: он спрашивает про себя, ответ — «нельзя». */
export const GetProjectRightsUcDef = UseCaseDef.define({
  name: 'getProjectRights',
  label: 'Права на проекты',
  description:
    'Что вызывающему можно делать с проектами компании и сотрудник ли он. Чего open-polis не дал узнать, того в ответе нет.',
  type: 'query',
  aggregate: CompanyArDef,
  callers: ['guest', 'user', 'system'],
  visible: true,
  policy: allowAll,
  input: v.object({
    companyId: CompanyState.entries.uuid,
    projectId: v.pipe(
      v.optional(GetProjectUcDef.input.entries.projectId),
      v.description('О каком проекте речь; нет — только можно ли завести'),
    ),
  }),
  output: v.object({
    isMember: v.optional(
      F.boolean('Состоит ли в компании или руководит ею; нет — не узнали'),
    ),
    canStart: v.optional(
      F.boolean('Может ли заводить проекты; нет — не узнали'),
    ),
    canEdit: v.optional(
      F.boolean(
        'Может ли менять этот проект; закрытый — никто; нет — не узнали',
      ),
    ),
    canAccept: v.optional(
      F.boolean(
        'Может ли принять и вернуть эту цель внутри проекта: решает open-polis; закрытую — никто; нет — не узнали',
      ),
    ),
  }),
  errors: [],
  calls: [GetPolisUcDef, GetProjectUcDef],
});
