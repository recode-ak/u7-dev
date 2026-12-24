import type { AppEnv } from '@u7-dev/assembly';
import { App } from '@u7-dev/assembly';
import { TempDir, testUuid } from 'dmg-core/testing';
import { TelegramWorld } from 'dmg-ui/tg-bot/testing';
import { company, type OpenPolisSource } from 'open-polis/connect';
import { BotNode } from './bot-node';

/** Люди мира: номера Telegram; имя в Telegram задаёт сам апдейт. */
export const PERSONS = {
  saule: { telegram: 7001, name: 'Сауле' },
  nurlan: { telegram: 7002, name: 'Нурлан' },
  nurbolat: { telegram: 7003, name: 'Нурболат' },
};

export const POLIS_ID = testUuid('u7-dev');

/** Компания мира: Нурболат руководит, Нурлан — член, Сауле не состоит. */
export const COMPANY = company({
  polisId: POLIS_ID,
  name: 'u7-dev',
  description: 'Делаем приложения для Уральска.\nЖивём как полис.',
  leader: { personId: testUuid('nurbolat'), name: 'Нурболат' },
  members: [{ personId: testUuid('nurlan'), name: 'Нурлан', voice: false }],
});

/** «Старт» узнанного, когда всё открывается; `place` — строка о его месте. */
export const HELLO = (
  greeting: string,
  place = '',
) => `${greeting} Это бот компании u7-dev.

Делаем приложения для Уральска.
Живём как полис.

О компании
Руководитель: Нурболат
В компании: 2 человека${place}

Есть задача для нас или хочешь здесь работать — загляни ниже и напиши руководителю.
Знакомство ничего не стоит и ни к чему не обязывает.

Я записал тебя, чтобы узнавать при встрече.`;

/** Мир бота; откуда люди и компания: в памяти или сервис за HTTP. */
export const botWorld = (
  users: (dir: TempDir) => AppEnv['users'],
  openPolis: OpenPolisSource = { companies: [COMPANY] },
) => {
  const dir = TempDir.create('u7-bot-');
  return TelegramWorld.create({
    app: (ports) =>
      new App(
        { mode: 'test', dataDir: dir.path, users: users(dir), openPolis },
        ports,
      ),
    bot: (app, { telegram, observer, ids }) =>
      new BotNode({
        app,
        api: telegram,
        bot: 7350007777,
        polisId: POLIS_ID,
        invitationAuthorId: testUuid('nurbolat'),
        invitationPhone: '+70000000000',
        observer,
        ids,
      }),
    persons: PERSONS,
    cleanup: () => dir.dispose(),
  });
};

export type BotWorld = Awaited<ReturnType<typeof botWorld>>;

/** Апдейт с тем, как человека зовут в Telegram: построитель мира имени не меняет. */
export const sayAs = (
  world: BotWorld,
  key: keyof typeof PERSONS,
  from: { readonly first_name: string; readonly username?: string },
  text = '/start',
) => {
  const update = world.updates.text(PERSONS[key].telegram, text);
  const { message } = update;
  return world.receive({
    ...update,
    message: { ...message, from: { ...message.from, ...from } },
  });
};
