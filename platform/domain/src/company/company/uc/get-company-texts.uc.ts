import { allowAll, F, UseCaseDef } from 'dmg-core';
import * as v from 'valibot';
import { GetPolisUcDef } from '../../../polis/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyPart } from '../company.parts';
import { CompanyState, CompanyText } from '../company.state';

const personal = (what: string) =>
  v.pipe(
    v.optional(CompanyText),
    v.description(`${what}; нет — нынешний руководитель не заполнил`),
  );

/** Открыто всем, и гостю: эти тексты бот и показывает людям. */
export const GetCompanyTextsUcDef = UseCaseDef.define({
  name: 'getCompanyTexts',
  label: 'Тексты компании',
  description:
    'Что компания говорит о себе в «Приёмной». Личное прежнего руководителя не отдаёт; open-polis молчит — отдаёт последнее записанное.',
  type: 'query',
  aggregate: CompanyArDef,
  callers: ['guest', 'user', 'system'],
  visible: true,
  policy: allowAll,
  input: v.object({ companyId: CompanyState.entries.uuid }),
  output: v.object({
    invitation: personal('Приглашение руководителя'),
    phone: personal('Телефон руководителя'),
    replyTime: personal('Как скоро отвечает руководитель'),
    order: CompanyText,
    work: CompanyText,
    howWeWork: CompanyText,
    restorable: v.pipe(
      v.array(CompanyPart),
      v.description('Части, у которых есть прежний текст'),
    ),
    canEdit: F.boolean('Может ли вызывающий править тексты'),
  }),
  errors: [],
  calls: [GetPolisUcDef],
});
