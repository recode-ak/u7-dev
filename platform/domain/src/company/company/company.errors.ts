import { ErrorDef } from 'dmg-core';

export const CompanyErrors = ErrorDef.define('COMPANY', {
  NOTHING_TO_RESTORE: {
    kind: 'conflict',
    label: 'Возвращать нечего: этот текст ещё не меняли',
    description: 'Часть не правили, или её правил прежний руководитель.',
  },
  PROJECT_NOT_SENT: {
    kind: 'internal',
    label:
      'Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.',
    description:
      'open-polis не ответил на проверку права: до записи проекта не дошло, повторить безопасно.',
  },
});
