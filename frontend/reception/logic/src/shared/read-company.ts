import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { refusalCode } from '@u7-dev/kernel';
import { CoreErrors, type OutputOf } from 'dmg-core';
import type { ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';

export type Polis = OutputOf<typeof GetPolisUcDef>;

/** Чтение, которому открыта компания. */
export type CompanyRead = ReadPort<{
  readonly reads: readonly [typeof GetPolisUcDef];
}>;

/**
 * Наша компания — единственное место, где раздел читает open-polis. Не
 * прочитать — `undefined`: экран покажет остальное.
 *
 * Молчание сервиса — не наша ошибка, его записал транспорт. Любой другой
 * отказ — ошибка: неверный uuid в настройке или разошедшийся договор.
 */
export const readCompany = async (
  { polisId, logger }: OwnCompany,
  read: CompanyRead,
): Promise<Polis | undefined> => {
  const found = await read(GetPolisUcDef, { polisId });
  if (found.ok) return found.value;
  if (found.error.code !== CoreErrors.SERVICE_UNAVAILABLE.code) {
    logger.error('companyFacts', 'компания не прочитана', {
      code: refusalCode(found.error),
    });
  }
  return undefined;
};
