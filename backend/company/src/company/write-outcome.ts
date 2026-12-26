import { CompanyErrors } from '@u7-dev/domain/company';
import { CoreErrors, type DomainError } from 'dmg-core';

type Failed = { readonly ok: false; readonly error: DomainError };

// `SERVICE_UNAVAILABLE` наших команд значит одно: ушла ли запись, неизвестно.

/** Отказ до записи: open-polis молчит — записи точно не было. */
export const beforeWrite = <F extends Failed>(failed: F) =>
  failed.error.code === CoreErrors.SERVICE_UNAVAILABLE.code
    ? CompanyErrors.NOT_SENT.err()
    : failed;

/** Отказ самой записи: ответ не разобрать — она могла и пройти. */
export const ofWrite = <F extends Failed>(
  failed: F,
  service: 'polis' | 'projects',
) =>
  failed.error.code === CoreErrors.SERVER_INTERNAL.code
    ? CoreErrors.SERVICE_UNAVAILABLE.err({ service })
    : failed;
