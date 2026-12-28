import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import type { App } from '@u7-dev/assembly';
import {
  CreateTaskUcDef,
  ListPersonTasksUcDef,
  ProjectNoticeEvents,
  ProjectsModuleDef,
  ReturnStageUcDef,
  TaskNoticeEvents,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { GuestCaller, UserCaller } from 'dmg-core';
import { MemoryFeed, Trace } from 'dmg-core/app';
import {
  expectOk,
  MemoryLogger,
  testEnvelope,
  testUuid,
} from 'dmg-core/testing';
import { company, polisEvents, project } from 'open-polis/connect';
import { person } from 'open-users/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  PERSONS,
  POLIS_ID,
  sayAs,
} from './bot-world.fixture';

// «На мне» целиком: экраны — пакета open-polis, карточки и сверка — наши.
// Источник в памяти событий не шлёт: их кладёт в шину тест.

const OWN = testUuid('u7-dev-project');
const ORDER = testUuid('bakery');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const stage = (name: string, state: 'submitted' | 'started' = 'submitted') =>
  ({ name, result: 'Обещали', check: 'Проверить', state }) as const;

let world: BotWorld;
let feed: MemoryFeed;
let app: App;
let source: { down?: boolean };

const setUp = async (orderStages: ReturnType<typeof stage>[] = []) => {
  const openPolis = {
    app: 'u7-dev',
    down: false,
    companies: [company({ ...COMPANY, ownerApp: 'u7-dev' })],
    projects: [
      project({
        projectId: OWN,
        polisId: POLIS_ID,
        name: 'Бот',
        result: 'Бот компании.',
        manager: NURBOLAT,
        stages: [stage('Приёмная'), stage('Проекты')],
      }),
      project({
        projectId: ORDER,
        polisId: POLIS_ID,
        name: 'Сайт',
        result: 'Есть.',
        customer: 'Пекарня',
        manager: NURLAN,
        stages: orderStages,
      }),
    ],
  };
  source = openPolis;
  world = await botWorld(
    () => ({
      people: [
        LEADER,
        person({
          uuid: NURLAN,
          name: 'Нурлан',
          telegramId: PERSONS.nurlan.telegram,
        }),
      ],
    }),
    openPolis,
    (clock) => {
      feed = new MemoryFeed({
        clock,
        logger: new MemoryLogger(),
        alive: [polisEvents.name],
      });
      return feed;
    },
    (made) => {
      app = made;
    },
  );
  await app.feeds?.catchUp();
};
beforeEach(() => setUp());
afterEach(() => world.cleanup());

const open = async (key: 'nurbolat' | 'nurlan' | 'saule' = 'nurbolat') => {
  await sayAs(world, key, { first_name: PERSONS[key].name }, '/tasks');
  return world.person(key);
};
const tasksOf = async (personId: string) =>
  expectOk(
    await app.api.dispatch(
      ProjectsModuleDef,
      ListPersonTasksUcDef.command({ personId }),
      new GuestCaller<AppUser>(),
      Trace.fromRequest({ requestId: crypto.randomUUID() }),
    ),
  );
const came = async (envelope: Parameters<MemoryFeed['put']>[1]) => {
  await feed.put(polisEvents.name, envelope, { app: 'u7-dev' });
  await app.feeds?.catchUp();
  await world.settled();
};
const opened = async (personId: string, key: string) => {
  const task = (await tasksOf(personId)).find(({ app }) => app?.key === key);
  if (task?.app === undefined) throw new Error(`нет задачи ${key}`);
  const { taskId } = task;
  return testEnvelope(TaskNoticeEvents.opened, {
    app: 'u7-dev',
    polisId: POLIS_ID,
    taskId,
    personId,
    kind: task.app.kind,
    key,
  });
};
/** Стадию вернул Нурболат мимо бота. */
const giveBack = async () =>
  expectOk(
    await app.api.dispatch(
      ProjectsModuleDef,
      ReturnStageUcDef.command({
        projectId: ORDER,
        stage: 1,
        words: 'Нет фото.',
        basis: 'own',
      }),
      new UserCaller<AppUser>({ uuid: NURBOLAT, hasRole: () => false }),
      Trace.fromRequest({ requestId: crypto.randomUUID() }),
    ),
  );

describe('«На мне»', () => {
  it('подключились — сданные стадии уже в списке; приняли — видна следующая', async () => {
    const leader = await open();
    const { text } = leader.last();
    expect(text).toContain('На мне · 1 из 2');
    expect(text).toContain('Прими стадию «Приёмная»');
    expect(text).toContain('Как проверить: Проверить');
    expect(text).toContain('Проект: Бот');
    expect(leader.labels().slice(0, 3)).toEqual([
      'Принять',
      'Вернуть',
      'К проекту',
    ]);

    await leader.press('Принять');
    expect(leader.last().text).toContain('Слова приёмки');
    await leader.press('След. ▶️');
    expect(leader.last().text).toContain('Принять стадию?');
    await leader.press('Да');
    expect(leader.last().text).toContain('Готово, стадия «Приёмная» принята.');
    expect(leader.last().text).toContain('Прими стадию «Проекты»');
  });

  it('подписи строк — жирным, кнопки об одном — в один ряд', async () => {
    const leader = await open();
    const { text, entities, keyboard } = leader.last();
    const bold = entities
      .filter(({ type }) => type === 'bold')
      .map(({ offset, length }) => text.slice(offset, offset + length));
    expect(bold).toEqual([
      'На мне · 1 из 2',
      'Прими стадию «Приёмная»',
      'Обещали:',
      'Как проверить:',
      'Готово:',
      'Где посмотреть:',
      'Проект:',
      'Ждёт:',
    ]);
    expect(keyboard.map((row) => row.map((button) => button.text))).toEqual([
      ['Принять', 'Вернуть', 'К проекту'],
      ['След. »'],
      ['Поставить задачу', 'Я поручил'],
      ['В начало'],
    ]);
  });

  it('вернули со словами — задачи нет, стадия в работе', async () => {
    const leader = await open();
    await leader.press('Вернуть');
    expect(leader.last().text).toContain('Чего не хватает?');
    await sayAs(world, 'nurbolat', { first_name: 'Нурболат' }, 'Нет фото.');
    expect(leader.last().text).toContain(
      'Готово, стадия «Приёмная» снова в работе.',
    );
    expect(leader.last().text).toContain('1 из 1');
  });

  it('проект на заказ — спрашиваем, кто проверил', async () => {
    await world.cleanup();
    await setUp([stage('Форма')]);
    const leader = await open();
    await leader.press('След. »');
    await leader.press('След. »');
    expect(leader.last().text).toContain('Прими стадию «Форма»');
    await leader.press('Принять');
    expect(leader.last().text).toContain('Кто проверил?');
    await leader.press('Проверил заказчик');
    await leader.press('След. ▶️');
    await leader.press('✅ Отправить');
    await leader.press('Да');
    expect(leader.last().text).toContain('Готово, стадия «Форма» принята.');
  });

  it('событие «открыта» — сообщение, кнопка ведёт на эту задачу', async () => {
    await came(await opened(NURBOLAT, `${OWN}:2`));
    const leader = world.person('nurbolat');
    expect(leader.last().text).toBe(
      'Новая задача: прими стадию «Проекты», проект «Бот»',
    );
    await leader.press('К задаче');
    expect(leader.last().text).toContain('Прими стадию «Проекты»');
  });

  it('событие опоздало, стадию уже приняли — сообщения нет', async () => {
    const late = await opened(NURBOLAT, `${OWN}:1`);
    const leader = await open();
    await leader.press('Принять');
    await leader.press('След. ▶️');
    await leader.press('Да');
    const before = leader.last().text;
    await came(late);
    expect(leader.last().text).toBe(before);
  });

  it('стадию вернули — событие открывает менеджеру «Доделать» и закрывает «Принять»', async () => {
    await world.cleanup();
    await setUp([stage('Форма')]);
    expect(await tasksOf(NURLAN)).toEqual([]);
    await giveBack();
    await came(
      testEnvelope(ProjectNoticeEvents.stageBack, {
        app: 'u7-dev',
        polisId: POLIS_ID,
        projectId: ORDER,
        stage: 1,
      }),
    );
    expect(await tasksOf(NURBOLAT)).toHaveLength(2);
    await came(await opened(NURLAN, `${ORDER}:1`));

    const manager = world.person('nurlan');
    expect(manager.last().text).toBe(
      'Новая задача: доделай стадию «Форма», проект «Сайт»',
    );
    await manager.press('К задаче');
    expect(manager.last().text).toContain('Что доделать: Нет фото.');
    await manager.press('К проекту');
    expect(manager.last().text).toContain('Сайт');
  });

  it('open-polis молчит — так и сказано, «Старт» отвечает', async () => {
    source.down = true;
    const leader = await open();
    expect(leader.last().text).toContain('Задачи временно недоступны');
    await sayAs(world, 'nurbolat', { first_name: 'Нурболат' });
    expect(leader.last().text).toContain('Это бот компании');
    expect(leader.labels()).toContain('На мне');
  });

  it('задач нет — поручить можно сразу, как и сказано в «Помощи»', async () => {
    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });
    const nurlan = world.person('nurlan');
    await nurlan.press('Помощь');
    expect(nurlan.last().text).toContain('«Я поручил» → «Поставить задачу»');
    await nurlan.press('Назад');
    await nurlan.press('Я поручил');
    expect(nurlan.labels()).toContain('Поставить задачу');
  });

  it('предложили списку — «Можно взять» у каждого; взял один — у другого её нет', async () => {
    expectOk(
      await app.api.dispatch(
        ProjectsModuleDef,
        CreateTaskUcDef.command({
          polisId: POLIS_ID,
          text: 'Встретить курьера',
          personIds: [NURLAN, NURBOLAT],
        }),
        new UserCaller<AppUser>({ uuid: NURBOLAT, hasRole: () => false }),
        Trace.fromRequest({ requestId: crypto.randomUUID() }),
      ),
    );
    const texts = async (personId: string) =>
      (await tasksOf(personId)).map(({ text }) => text);
    expect(await texts(NURBOLAT)).toContain('Встретить курьера');

    const nurlan = await open('nurlan');
    expect(nurlan.last().text).toContain('Можно взять: никто ещё не взял');
    await nurlan.press('Открыть');
    await nurlan.press('Беру');
    await open('nurlan');
    expect(nurlan.last().text).toContain('Встретить курьера');
    expect(nurlan.last().text).not.toContain('Можно взять');
    expect(await texts(NURBOLAT)).not.toContain('Встретить курьера');

    await sayAs(world, 'nurbolat', { first_name: 'Нурболат' }, '/authored');
    const leader = world.person('nurbolat');
    expect(leader.last().text).toContain('Я поручил');
    expect(leader.last().text).toContain('Встретить курьера — делает Нурлан');
  });

  it('«На мне» и «Я поручил» на «Старте» — у своих, посторонний их не видит', async () => {
    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });
    expect(
      world
        .person('nurlan')
        .last()
        .keyboard.map((row) => row.map(({ text }) => text)),
    ).toContainEqual(['На мне', 'Я поручил']);
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    expect(world.person('saule').labels()).not.toContain('На мне');
    expect(world.person('saule').labels()).not.toContain('Я поручил');
    // И «Помощь» о задачах — тоже только своим.
    await world.person('saule').press('Помощь');
    expect(world.person('saule').last().text).not.toContain('Поручить');
    await world.person('nurlan').press('Помощь');
    expect(world.person('nurlan').last().text).toContain('Поручить задачу');
  });
});

describe('закрыли поручение', () => {
  const give = async (text: string) => {
    expectOk(
      await app.api.dispatch(
        ProjectsModuleDef,
        CreateTaskUcDef.command({
          polisId: POLIS_ID,
          text,
          personIds: [NURLAN],
        }),
        new UserCaller<AppUser>({ uuid: NURBOLAT, hasRole: () => false }),
        Trace.fromRequest({ requestId: crypto.randomUUID() }),
      ),
    );
    const task = (await tasksOf(NURLAN)).find((one) => one.text === text);
    if (task === undefined) throw new Error('поручения нет');
    const nurlan = await open('nurlan');
    await nurlan.press('Открыть');
    await nurlan.press('Беру');
    await nurlan.press('Выполнено');
    return { nurlan, taskId: task.taskId };
  };

  it('сказал, что сделал, — автору приходит вместе с отчётом', async () => {
    const { nurlan, taskId } = await give('Встретить курьера');
    await sayAs(
      world,
      'nurlan',
      { first_name: 'Нурлан' },
      'Коробка на складе.',
    );
    await nurlan.press('Да');
    expect(nurlan.last().text).toContain('Сделано: Коробка на складе.');

    await came(
      testEnvelope(TaskNoticeEvents.settled, {
        app: 'u7-dev',
        polisId: POLIS_ID,
        taskId,
        outcome: 'done',
        authorId: NURBOLAT,
      }),
    );
    const author = world.person('nurbolat');
    expect(author.last().text).toContain('Встретить курьера');
    expect(author.last().text).toContain('Сделано: Коробка на складе.');
    await author.press('К задаче');
    expect(author.last().text).toContain('Сделано: Коробка на складе.');
  });

  it('«Без отчёта» — закрыто, отчёт можно добавить потом', async () => {
    const { nurlan } = await give('Полить цветы');
    await nurlan.press('Без отчёта');
    await nurlan.press('Да');
    expect(nurlan.last().text).toContain('Выполнена');
    expect(nurlan.last().text).not.toContain('Сделано');
    expect(nurlan.labels()).toContain('Добавить отчёт');
  });
});
