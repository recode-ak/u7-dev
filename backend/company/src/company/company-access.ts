import { CompanyAr } from '@u7-dev/domain/company';
import type { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type OutputOf, ok, type Result, type Timestamp } from 'dmg-core';
import type { CompanyRepo } from './company.repo';

export type CompanyAccess = {
  readonly company: CompanyAr;
  readonly leaderId: string;
};

/** Компания из хранилища; ещё не правили — новая, с начальными текстами. */
export const companyOf = async (
  repo: CompanyRepo,
  uuid: string,
  at: Timestamp,
): Promise<CompanyAr> =>
  (await repo.findById(uuid)) ?? CompanyAr.create({ uuid }, at);

/** Что нужно праву и правке: кто руководит по open-polis и сама компания. */
export const companyAccess = async <E>(
  company: () => Promise<CompanyAr>,
  askPolis: () => Promise<Result<OutputOf<typeof GetPolisUcDef>, E>>,
) => {
  const polis = await askPolis();
  if (!polis.ok) return polis;
  const access: CompanyAccess = {
    company: await company(),
    leaderId: polis.value.leader.personId,
  };
  return ok(access);
};
