import type { App } from '@u7-dev/assembly';
import { OUR_APP } from '@u7-dev/domain/company/contract';
import type { Timestamp } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import { type CompaniesSource, company } from 'open-polis/connect';
import type { person } from 'open-users/connect';
import { botWorld, COMPANY, POLIS_ID } from '../bot-world.fixture';
import { devProjects } from './dev-projects';
import { seedDeeds } from './seed-deeds';

type Made = {
  readonly source: CompaniesSource & { app: string };
  readonly now: Timestamp;
};

/** Хозяин — наш бот, как у компании для разработки: без него задачу не взять. */
const OWNED = company({ ...COMPANY, ownerApp: OUR_APP });

/** Мир тестов с учебными делами: те же, что в dev-режиме бота. */
export const devWorld = async (
  people: ReturnType<typeof person>[],
  owned: CompaniesSource['companies'][number] = OWNED,
) => {
  const whose = {
    polisId: POLIS_ID,
    leader: testUuid('nurbolat'),
    member: testUuid('nurlan'),
  };
  let app: App | undefined;
  let made: Made | undefined;
  const world = await botWorld(
    () => ({ people }),
    // Примеры с датами — от часов мира: «вчера» у бота своё.
    (now) => {
      const source = {
        app: OUR_APP,
        companies: [owned],
        projects: devProjects(whose, now),
      };
      made = { source, now };
      return source;
    },
    undefined,
    (built) => {
      app = built;
    },
  );
  if (!app || !made) throw new Error('приложение не собрано');
  // Как в настоящем боте: закрытое раньше и записано раньше. По миллисекунде на
  // команду — порядок есть, а до полуночи не дойти.
  const { core } = world;
  await seedDeeds(app, made.source, whose, made.now, () =>
    core.setNow(core.now() + 1),
  );
  return { world, whose };
};
