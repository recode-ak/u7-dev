import type { AppEnv, AppPorts } from '@u7-dev/assembly';
import { App } from '@u7-dev/assembly';
import { ProjectsModuleDef } from '@u7-dev/domain/projects/contract';
import type { Timestamp } from 'dmg-core';
import type { Clock } from 'dmg-core/app';
import { TempDir, testUuid } from 'dmg-core/testing';
import { TelegramWorld } from 'dmg-ui/tg-bot/testing';
import { company, type OpenPolisSource } from 'open-polis/connect';
import { person } from 'open-users/connect';
import { BotNode } from './bot-node';
import { DevGoals } from './dev/dev-goals';
import type { DevGoal } from './dev/dev-goals.types';
import { PERSONS } from './dev/dev-persons.const';

export { PERSONS };

export const POLIS_ID = testUuid('u7-dev');

/** Компания мира: Нурболат руководит, Нурлан — член, Сауле не состоит. */
export const COMPANY = company({
  polisId: POLIS_ID,
  name: 'u7-dev',
  description: 'Делаем приложения для Уральска.\nЖивём как полис.',
  leader: { personId: testUuid('nurbolat'), name: 'Нурболат' },
  members: [{ personId: testUuid('nurlan'), name: 'Нурлан', voice: false }],
});

/** «Старт» узнанного, когда всё открывается. */
export const HELLO = (greeting: string) => `${greeting} Это бот компании u7-dev.

Делаем приложения для Уральска.
Живём как полис.

Есть задача или хочешь работать с нами — заглядывай в «Приёмную»: там всё о нас и наши контакты.`;

/** Мир бота; откуда люди и компания: в памяти или сервис за HTTP; примеры с датами — от часов мира. */
export const botWorld = (
  users: (dir: TempDir) => AppEnv['users'],
  openPolis: OpenPolisSource | ((now: Timestamp) => OpenPolisSource) = {
    companies: [COMPANY],
  },
  /** Шина событий соседей: собирают её от часов мира. */
  feedOf?: (clock: Clock) => AppPorts['feed'],
  /** Собранное приложение: тесту, который зовёт его мимо бота. */
  built: (app: App) => void = () => {},
  /** Данные, которые переживут мир: тесту о перезапуске; убирает их он сам. */
  kept?: TempDir,
) => {
  const dir = kept ?? TempDir.create('u7-bot-');
  return TelegramWorld.create({
    app: (ports) => {
      const app = new App(
        {
          mode: 'test',
          dataDir: dir.path,
          users: users(dir),
          openPolis:
            typeof openPolis === 'function'
              ? openPolis(ports.clock())
              : openPolis,
          companyId: POLIS_ID,
        },
        { ...ports, feed: feedOf?.(ports.clock) },
      );
      built(app);
      return app;
    },
    start: (app) => app.start(),
    bot: (app, { telegram, observer, ids }) =>
      new BotNode({
        app,
        api: telegram,
        bot: 7350007777,
        polisId: POLIS_ID,
        observer,
        ids,
      }),
    persons: PERSONS,
    cleanup: () => (kept === undefined ? dir.dispose() : undefined),
  });
};

/** Цели внутри проекта — командами того, кто ведёт проект. */
export const addGoals = (
  { api }: App,
  goalId: string,
  goals: readonly DevGoal[],
  manager = testUuid('nurbolat'),
): Promise<void> =>
  new DevGoals(
    (command, caller, trace) =>
      api.dispatch(ProjectsModuleDef, command, caller, trace),
    manager,
  ).add(goalId, goals);

export type BotWorld = Awaited<ReturnType<typeof botWorld>>;

/** Апдейт с тем, как человека зовут в Telegram: построитель мира имени не меняет. */
export const sayAs = (
  world: BotWorld,
  key: keyof typeof PERSONS,
  from: { readonly first_name: string; readonly username?: string },
  text = '/start',
  entities: Parameters<BotWorld['updates']['text']>[2] = undefined,
) => {
  const update = world.updates.text(PERSONS[key].telegram, text, entities);
  const { message } = update;
  return world.receive({
    ...update,
    message: { ...message, from: { ...message.from, ...from } },
  });
};

/** Открывает дело из дерева: на кнопке его номер, имя — в тексте рядом. */
export const pressDeed = async (
  who: ReturnType<BotWorld['person']>,
  name: string,
): Promise<void> => {
  const row = who
    .lines()
    .flatMap(({ text }) => text.split('\n'))
    .map((line) => /^ *([\d.]*\d)\.? (?:📁 |🎯 |📌 )?(.*)$/u.exec(line))
    .findLast((found) => found?.[2]?.startsWith(name));
  await who.press(row?.[1] ?? name);
};

/** Руководитель мира в open-users: узнают по номеру Telegram. */
export const LEADER = person({
  uuid: testUuid('nurbolat'),
  name: 'Нурболат',
  telegramId: PERSONS.nurbolat.telegram,
  nick: '0_nurbolat',
});

/** Нурболат пишет о себе и о компании в «Править тексты»: кнопка → текст. */
export const leaderWrites = async (
  world: BotWorld,
  texts: Readonly<Record<string, string>>,
) => {
  const from = { first_name: 'Нурболат', username: '0_nurbolat' };
  const leader = world.person('nurbolat');
  for (const [part, text] of Object.entries(texts)) {
    await sayAs(world, 'nurbolat', from);
    await leader.press('Приёмная');
    await leader.press('Править тексты');
    await leader.press(part);
    await leader.press('Изменить');
    await sayAs(world, 'nurbolat', from, text);
  }
  return leader;
};
