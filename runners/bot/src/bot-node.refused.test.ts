import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import type { App } from '@u7-dev/assembly';
import { MemoryFeed } from 'dmg-core/app';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { company, polisEvents, project } from 'open-polis/connect';
import {
  addGoals,
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  POLIS_ID,
  sayAs,
} from './bot-world.fixture';
import type { DevGoal } from './dev/dev-goals.types';
import { NEWER_CODE, PolisService } from './polis-service.fixture';

// Сервис новее бота и отвечает отказом, которого бот не знает: человек слышит
// «нельзя», а не «не знаю, записалось ли», и набранное не пропадает.

const REFUSED = 'Сейчас это сделать нельзя';
const FROM = { first_name: 'Нурболат', username: '0_nurbolat' };
const PROJECT = testUuid('u7-dev-project');
const goal = (name: string): DevGoal => ({
  projectId: testUuid(name),
  name,
  result: 'Обещали',
  check: 'Проверить',
  step: 'submitted',
});

let world: BotWorld;
let service: PolisService;
beforeEach(async () => {
  let app: App | undefined;
  service = new PolisService(
    [company({ ...COMPANY, ownerApp: 'u7-dev' })],
    [
      project({
        projectId: PROJECT,
        polisId: POLIS_ID,
        name: 'u7-dev',
        result: 'Бот компании.',
        manager: testUuid('nurbolat'),
      }),
    ],
  );
  world = await botWorld(
    () => ({ people: [LEADER] }),
    { url: service.url, app: 'u7-dev' },
    (clock) =>
      new MemoryFeed({
        clock,
        logger: new MemoryLogger(),
        alive: [polisEvents.name],
      }),
    (made) => {
      app = made;
    },
  );
  if (app === undefined) throw new Error('приложение не собрано');
  await addGoals(app, PROJECT, [goal('Приёмная'), goal('Проекты')]);
  await app.feeds?.catchUp();
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

const say = (text: string) => sayAs(world, 'nurbolat', FROM, text);
const leader = () => world.person('nurbolat');
/** Кнопка — в скобках, прочее человек пишет. */
const walk = async (steps: readonly string[]) => {
  for (const step of steps) {
    const button = /^\[(.+)\]$/.exec(step)?.[1];
    await (button === undefined ? say(step) : leader().press(button));
  }
};

const CARD = [
  '/start',
  '[Дела]',
  '[1. u7-dev]',
  '[1. 🎯 Приёмная — ждёт твоей приёмки]',
];
const CHANGE = [
  '/start',
  '[Дела]',
  '[1. u7-dev]',
  '[Ещё о проекте]',
  '[Изменить]',
  '[Имя]',
  'Другое имя',
];
const START = ['/start', '[Дела]', '[Завести проект]'];
const RECORD = ['/start', '[Приёмная]', '[Править тексты]'];
const GIVE = ['/authored', '[Поставить задачу]', '[Ты]', '[Поставить]'];

describe('отказ, которого бот не знает', () => {
  it.each([
    ['приёмка', 'acceptGoal', [...CARD, '[Принять]'], 'Проверено'],
    ['приёмка из «На мне»', 'acceptGoal', ['/tasks', '[Принять]'], 'Проверено'],
  ] as const)(
    '%s — «нельзя», можно отправить снова',
    async (_, uc, steps, kept) => {
      await walk(steps);
      service.faults.set(uc, 'newer');
      await walk(['[След. ▶️]', '[Да]']);
      expect(leader().last().text).toContain(REFUSED);
      expect(leader().last().text).toContain(kept);

      service.faults.clear();
      await walk(['[✅ Отправить]', '[Да]']);
      expect(leader().last().text).toContain('цель «Приёмная» принята');
    },
  );

  it.each([
    [
      'возврат цели',
      'returnGoal',
      [...CARD, '[Вернуть]'],
      ['Нет фото.'],
      'Нет фото.',
      'снова в работе',
    ],
    [
      'правка проекта',
      'changeProject',
      CHANGE,
      ['Так зовём.', '[✅ Отправить]'],
      'Другое имя',
      'Готово, изменил.',
    ],
    [
      'новый проект',
      'createProject',
      [...START, 'Сайт', 'Заказы.', '[Делаем для себя]', '[Без срока]'],
      ['[✅ Отправить]'],
      'Заказы.',
      'Готово, проект уже видят все.',
    ],
    [
      'описание компании',
      'describePolis',
      [...RECORD, '[Описание компании]', '[Изменить]'],
      ['Новое описание.'],
      'Новое описание.',
      'Готово, люди уже видят новый текст.',
    ],
    [
      'поручение',
      'createTask',
      [...GIVE, 'Встретить курьера', '[След. ▶️]'],
      ['[✅ Отправить]'],
      'Встретить курьера',
      'Задача поставлена.',
    ],
  ] as const)(
    '%s — «нельзя», набранное цело, повтор проходит',
    async (_, uc, before, send, kept, done) => {
      await walk(before);
      service.faults.set(uc, 'newer');
      await walk(send);
      expect(leader().last().text).toContain(REFUSED);
      expect(leader().last().text).toContain(kept);

      service.faults.clear();
      await walk(['[✅ Отправить]']);
      expect(leader().last().text).toContain(done);
    },
  );

  it.each([
    ['«На мне»', '/tasks', 'listPersonTasks'],
    ['«Я поручил»', '/authored', 'listAuthoredTasks'],
  ] as const)(
    '%s не прочитать — «не открывается», а не «нельзя»',
    async (_, command, uc) => {
      service.faults.set(uc, 'newer');
      await say(command);
      expect(leader().last().text).toContain('Список сейчас не открывается.');
      expect(leader().last().text).not.toContain(REFUSED);

      service.faults.clear();
      await walk(['[Повторить]']);
      expect(leader().last().text).not.toContain('не открывается');
    },
  );

  it('при чтении — экран без этих сведений, в журнале исходный код без чужих полей', async () => {
    service.faults.set('getPolis', 'newer');
    await say('/start');
    expect(leader().last().text).toContain('Сейчас не всё открывается');

    const { logger } = world.core.app.context;
    if (!(logger instanceof MemoryLogger))
      throw new Error('журнал не в памяти');
    expect(
      logger.records.filter(({ level }) => level === 'error'),
    ).toMatchObject([{ source: 'companyFacts', meta: { code: NEWER_CODE } }]);
    expect(JSON.stringify(logger.records)).not.toContain('личное');
  });
});
