import { expect, it } from 'bun:test';
import { join } from 'node:path';
import { UiFileNames, type UiNamesLayout } from 'dmg-ui/testing';

// NM-01: имена и места файлов UI — по раскладке проекта.

const LAYOUT: UiNamesLayout = {
  ui: 'platform/ui/src',
  logic: 'frontend/{m}/logic/src',
  channels: ['frontend/{m}/chat/src'],
  shells: ['runners/bot/src'],
};
const ROOT = join(import.meta.dir, '..');

const read = () =>
  Promise.all(
    ['platform/ui/src', 'frontend/*/*/src', 'runners/bot/src']
      .flatMap((dir) => [
        ...new Bun.Glob(`${dir}/**/*.ts`).scanSync({ cwd: ROOT }),
      ])
      .map(async (path) => ({
        path,
        text: await Bun.file(join(ROOT, path)).text(),
      })),
  );

it('файлы UI названы и лежат по правилу NM-01', async () => {
  expect(new UiFileNames(LAYOUT).check(await read())).toEqual([]);
});
