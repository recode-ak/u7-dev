import { ErrorDef } from 'dmg-core';

export const CompanyErrors = ErrorDef.define('COMPANY', {
  NOTHING_TO_RESTORE: {
    kind: 'conflict',
    label: 'Возвращать нечего: этот текст ещё не меняли',
    description: 'Часть не правили, или её правил прежний руководитель.',
  },
});
