import { CompanyAr, type CompanyArDef } from '@u7-dev/domain/company';
import type { StateOf } from 'dmg-core';
import { expectOk, RepoContract, testUuid } from 'dmg-core/testing';
import type { CompanyRepo } from '../company/company.repo';
import { CompanyRepoFake } from '../company/company.repo.fake';
import { CompanyJsonRepo } from './company.json-repo';

const T0 = Date.UTC(2026, 11, 24);

new RepoContract<CompanyAr, StateOf<typeof CompanyArDef>, CompanyRepo>({
  name: 'CompanyJsonRepo',
  real: (path) => new CompanyJsonRepo(path),
  fake: () => new CompanyRepoFake(),
  sample: (uuid) => {
    const company = CompanyAr.create({ uuid }, T0);
    expectOk(company.edit('work', 'Приходи', testUuid('nurbolat'), T0));
    return company;
  },
  restore: CompanyAr.restore,
}).describe();
