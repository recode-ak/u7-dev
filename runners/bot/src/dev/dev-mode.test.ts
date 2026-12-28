import { describe, expect, it } from 'bun:test';
import { App } from '@u7-dev/assembly';
import {
  ListNestedGoalsUcDef,
  ProjectsModuleDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { GuestCaller } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { expectOk, MemoryLogger } from 'dmg-core/testing';
import { MemoryBotApi, TestUpdates } from 'dmg-ui/tg-bot/testing';
import { BotEnv } from '../bot-env';
import { DevMode } from './dev-mode';
import { BAKERY } from './dev-projects';

const DEV = 990001;
const VARS = {
  APP_DATA_DIR: 'data',
  BOT_TOKEN: '7350007777:secret-token',
  BOT_DEV_ACCOUNT: String(DEV),
};
const make = (vars: Record<string, string> = {}) =>
  new DevMode({ ...VARS, ...vars }, new MemoryLogger());

describe('DevMode', () => {
  it('dev-аккаунт пишет от лица выбранной персоны', async () => {
    const seen: unknown[] = [];
    const updates = new TestUpdates();
    const mode = make();
    const target = mode.target(
      { receive: async (update) => void seen.push(update) },
      mode.wrap(new MemoryBotApi()),
    );

    await target.receive(updates.text(DEV, '/persona nurlan'));
    await target.receive(updates.text(DEV, '/start'));

    expect(seen).toMatchObject([
      { message: { from: { id: 7002, first_name: 'Нурлан' }, text: '/start' } },
    ]);
  });

  it('люди кейса — в памяти, ник есть и без настроек, данные — не в общем каталоге', () => {
    const env = make().env(new BotEnv(VARS).read());

    expect(env.app.dataDir).not.toBe(VARS.APP_DATA_DIR);
    expect(env.app.users).toMatchObject({
      people: [{ name: 'Нурболат', nick: '0_nurbolat' }, { name: 'Нурлан' }],
    });
  });

  it('учебные цели заводит в собранном приложении', async () => {
    const mode = make();
    const env = mode.env(new BotEnv(VARS).read());
    const app = new App(env.app, { logger: new MemoryLogger() });

    await mode.seed(app);

    const goals = expectOk(
      await app.api.dispatch(
        ProjectsModuleDef,
        ListNestedGoalsUcDef.command({ goalId: BAKERY }),
        new GuestCaller<AppUser>(),
        Trace.fromRequest({ requestId: 'r-1' }),
      ),
    );
    expect(goals.map(({ step }) => step)).toEqual([
      'accepted',
      'started',
      'next',
      'submitted',
      'submitted',
    ]);
  });

  it('обращение Нурболата ника на страницах не стирает', async () => {
    const seen: unknown[] = [];
    const updates = new TestUpdates();
    const mode = make();
    const target = mode.target(
      { receive: async (update) => void seen.push(update) },
      mode.wrap(new MemoryBotApi()),
    );

    await target.receive(updates.text(DEV, '/persona nurbolat'));
    await target.receive(updates.text(DEV, '/start'));

    expect(seen).toMatchObject([
      { message: { from: { username: '0_nurbolat' } } },
    ]);
  });

  it('с настоящими данными не запускается', () => {
    const production = new BotEnv(VARS).read();

    expect(() =>
      make().env({
        ...production,
        app: { ...production.app, mode: 'production' },
      }),
    ).toThrow('dev-режим — только для тестового бота');
  });

  it.each(['', 'nur', '-5'])('номер аккаунта «%s» — отказ', (account) => {
    expect(() => make({ BOT_DEV_ACCOUNT: account })).toThrow(
      'BOT_DEV_ACCOUNT: ожидается номер Telegram',
    );
  });
});
