import { CoreErrors, type DomainError } from 'dmg-core';

/**
 * Код отказа для журнала. Отказ, которого бот не знает, ядро отдаёт как
 * `SERVICE_REFUSED`: исходный код сервиса — внутри, его и пишем.
 */
export const refusalCode = ({ code, payload }: DomainError): string =>
  code === CoreErrors.SERVICE_REFUSED.code
    ? (CoreErrors.SERVICE_REFUSED.restore(payload)?.payload.code ?? code)
    : code;
