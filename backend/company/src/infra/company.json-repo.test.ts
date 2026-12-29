import { expect, it } from 'bun:test';
import { join } from 'node:path';
import { CompanyAr, type CompanyArDef } from '@u7-dev/domain/company';
import type { StateOf } from 'dmg-core';
import { expectOk, RepoContract, testUuid, useTempDir } from 'dmg-core/testing';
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
    expectOk(
      company.announce(
        {
          week: { from: '2026-12-17', to: '2026-12-23', reports: [{}] },
          summary: {
            id: testUuid('day'),
            day: '2026-12-23',
            to: T0,
            timeZone: 'Asia/Oral',
            made: 'model',
          },
        },
        [],
        T0,
      ),
    );
    return company;
  },
  restore: CompanyAr.restore,
}).describe();

const dir = useTempDir('company-repo-');

it('файл, записанный до рассылки итогов, открывается: тексты целы, отметки нет', async () => {
  const path = join(dir().path, 'company.company.json');
  const uuid = testUuid('u7-dev');
  const authorId = testUuid('nurbolat');
  await Bun.write(
    path,
    JSON.stringify([
      {
        uuid,
        version: 1,
        createdAt: T0,
        updatedAt: T0,
        texts: { work: { text: 'Приходи', authorId } },
        status: 'active',
      },
    ]),
  );

  const company = await CompanyJsonRepo.opened(path).findById(uuid);

  expect(company?.pageOf('work')).toBe('Приходи');
  expect(company?.snapshot()).not.toHaveProperty('announcedTo');
  expect(company?.snapshot()).not.toHaveProperty('announcedWeek');
});
