import { CompanyAr, CompanyArDef } from '@u7-dev/domain/company';
import type { StateOf } from 'dmg-core';
import { MemoryRepo } from 'dmg-core/testing';
import type { CompanyRepo } from './company.repo';

/**
 * Фейк порта `CompanyRepo` для тестов UC/ER/Job: запись — память базы,
 * `findById` — по uuid из памяти. Выборка порта (`find*`) со сценарием
 * в `queries` теста json-repo — `this.where` по ключам снимка и вопрос Ar,
 * как у настоящего; без сценария на фейке (`on: 'real'`) — `this.unanswered`.
 */
export class CompanyRepoFake
  extends MemoryRepo<CompanyAr, StateOf<typeof CompanyArDef>>
  implements CompanyRepo
{
  constructor() {
    super(CompanyArDef, CompanyAr.restore);
  }

  findById = async (uuid: string) => this.restored(uuid);
}
