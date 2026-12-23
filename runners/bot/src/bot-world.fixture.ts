import type { AppEnv } from '@u7-dev/assembly';
import { App } from '@u7-dev/assembly';
import { TempDir } from 'dmg-core/testing';
import { TelegramWorld } from 'dmg-ui/tg-bot/testing';
import { BotNode } from './bot-node';

/** Люди мира: номера Telegram; имя в Telegram задаёт сам апдейт. */
export const PERSONS = {
  saule: { telegram: 7001, name: 'Сауле' },
  nurlan: { telegram: 7002, name: 'Нурлан' },
};

/** Мир бота; `users` — откуда люди: в памяти или сервис за HTTP. */
export const botWorld = (users: (dir: TempDir) => AppEnv['users']) => {
  const dir = TempDir.create('u7-bot-');
  return TelegramWorld.create({
    app: (ports) =>
      new App({ mode: 'test', dataDir: dir.path, users: users(dir) }, ports),
    bot: (app, { telegram, observer, ids }) =>
      new BotNode({
        app,
        api: telegram,
        bot: 7350007777,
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
