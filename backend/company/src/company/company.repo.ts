import type { CompanyAr } from '@u7-dev/domain/company';
import type { Repository } from 'dmg-core/app';

/** Порт репозитория: принимает и возвращает Ar (API-03). */
export type CompanyRepo = Repository<CompanyAr> & {
  findById(uuid: string): Promise<CompanyAr | undefined>;
};
