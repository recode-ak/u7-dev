import { ErrorDef } from 'dmg-core';

export const CompanyErrors = ErrorDef.define('COMPANY', {
  BAD_PHONE: {
    kind: 'validation',
    label: 'Не похоже на номер: нужен плюс и цифры, например +70000000000',
    description: 'Телефон записан не как международный номер.',
  },
  NOTHING_TO_RESTORE: {
    kind: 'conflict',
    label: 'Возвращать нечего: этот текст ещё не меняли',
    description: 'Часть не правили, или её правил прежний руководитель.',
  },
});
