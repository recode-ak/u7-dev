import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  AcceptGoalUcDef,
  AddGoalUcDef,
  AssignManagerUcDef,
  CompleteProjectUcDef,
  CreateTaskUcDef,
  ListNestedGoalsUcDef,
  ProjectsModuleDef,
  StopProjectUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { SystemCaller, UserCaller } from 'dmg-core';
import { HttpCommandTransport, Trace } from 'dmg-core/app';
import { expectOk, MemoryLogger, testUuid } from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  POLIS_ID,
  sayAs,
} from './bot-world.fixture';
import { DevGoals } from './dev/dev-goals';
import type { DevGoal, GoalSender } from './dev/dev-goals.types';
import { PolisService } from './polis-service.fixture';

// Приёмка в проекте для себя; open-polis — за настоящим HTTP.

const PROJECT = testUuid('u7-dev-project');
const RECEPTION = testUuid('reception');
const PROJECTS = testUuid('projects');
const FROM = { first_name: 'Нурболат', username: '0_nurbolat' };
const goal = (projectId: string, name: string): DevGoal => ({
  projectId,
  name,
  result: 'Обещали',
  check: 'Проверить',
  step: 'submitted',
});
const GOALS = [goal(RECEPTION, 'Приёмная'), goal(PROJECTS, 'Проекты')];
const OWNED = company({ ...COMPANY, ownerApp: 'u7-dev' });

const theProject = (polisId: string, manager = 'nurbolat') =>
  project({
    projectId: PROJECT,
    polisId,
    name: 'u7-dev',
    result: 'Бот компании.',
    manager: testUuid(manager),
  });

let world: BotWorld;
let service: PolisService;
/** Команда сервису мимо бота. */
const send: GoalSender = (command, caller, trace) =>
  new HttpCommandTransport({
    url: service.url,
    app: 'мимо бота',
    logger: new MemoryLogger(),
  }).send(ProjectsModuleDef.name, command, caller, trace);
const addGoals = (
  goalId: string,
  goals: readonly DevGoal[],
  who = 'nurbolat',
) => new DevGoals(send, testUuid(who)).add(goalId, goals);

beforeEach(async () => {
  service = new PolisService([OWNED], [theProject(POLIS_ID)]);
  await addGoals(PROJECT, GOALS);
  world = await botWorld(() => ({ people: [LEADER] }), {
    url: service.url,
    app: 'u7-dev',
  });
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

const say = (text: string) => sayAs(world, 'nurbolat', FROM, text);
const opened = async () => {
  await say('/start');
  const leader = world.person('nurbolat');
  await leader.press('Дела');
  await leader.press('1. u7-dev');
  await pressRow(leader, '1. 🎯 Приёмная');
  return leader;
};
/** Кнопка строки: слово о том, чей ход, у неё от случая к случаю своё. */
const pressRow = (who: ReturnType<BotWorld['person']>, start: string) =>
  who.press(who.labels().find((one) => one.startsWith(start)) ?? start);
/** Действие Нурболата мимо бота. */
const elsewhere = async (command: Parameters<GoalSender>[0]) =>
  expectOk(
    await send(
      command,
      new UserCaller<AppUser>({
        uuid: testUuid('nurbolat'),
        hasRole: () => false,
      }),
      Trace.fromRequest({ requestId: crypto.randomUUID() }),
    ),
  );

/** «Принять» обычными словами, до конца. */
const acceptUsual = async () => {
  const leader = world.person('nurbolat');
  await leader.press('Принять');
  await leader.press('След. ▶️');
  await leader.press('Да');
  return leader;
};

describe('приёмка целей', () => {
  it('без своих слов: предупреждает, пишет обычные, ведёт к следующей', async () => {
    const leader = await opened();
    expect(leader.last().text).toContain('1. Приёмная');

    await leader.press('Принять');
    expect(leader.last().text).toContain('запишем «Проверено, всё работает.»');
    await leader.press('След. ▶️');
    expect(leader.last().text).toContain('Отменить приёмку нельзя');
    await leader.press('Да');
    expect(leader.last().text).toContain('цель «Приёмная» принята');
    expect(leader.last().text).toContain('2. Проекты');

    await leader.press('Все цели');
    await leader.press('1. Приёмная — принята');
    expect(leader.last().text).toContain('Проверено, всё работает.');
  });

  it('приняли последнюю — остаёмся на ней', async () => {
    await opened();
    await acceptUsual();
    const leader = await acceptUsual();
    expect(leader.last().text).toContain('цель «Проекты» принята');
    expect(leader.last().text).toContain('2. Проекты');
    expect(leader.labels()).not.toContain('Принять');
  });

  it('пока думал, решили без него — так и сказано', async () => {
    const leader = await opened();
    await leader.press('Принять');
    await elsewhere(
      AcceptGoalUcDef.command({
        projectId: RECEPTION,
        words: 'Принято раньше.',
        basis: 'own',
      }),
    );
    await leader.press('След. ▶️');
    await leader.press('Да');
    expect(leader.last().text).toContain('Цель уже закрыта, решать поздно.');
    expect(leader.last().text).toContain('Принято раньше.');
  });

  it('проект закрыли — решать поздно', async () => {
    const leader = await opened();
    await leader.press('Принять');
    await elsewhere(
      StopProjectUcDef.command({ projectId: PROJECT, reason: 'Передумали.' }),
    );
    await leader.press('След. ▶️');
    await leader.press('Да');
    expect(leader.last().text).toContain('Цель уже закрыта, решать поздно.');
    expect(leader.labels()).not.toContain('Принять');
  });

  it.each([
    ['отказал', 'refused'],
    ['ответ потерялся', 'lost'],
  ] as const)(
    'сервис %s — повторной кнопкой не врём',
    async (_title, fault) => {
      const leader = await opened();
      service.faults.set(AcceptGoalUcDef.name, fault);
      await acceptUsual();
      expect(leader.last().text).toContain('Не знаю, записалось ли.');
      expect(leader.labels().includes('Принять')).toBe(fault === 'refused');
    },
  );

  it('длинная цель под заметкой с длинным именем не теряет ни слова', async () => {
    const long = Array.from({ length: 300 }, (_, no) => `Обещаем ${no + 1}.`);
    await addGoals(PROJECT, [
      goal(testUuid('named'), 'Имя '.repeat(110).trim()),
      { ...goal(testUuid('long'), 'Длинная'), result: long.join(' ') },
    ]);

    await opened();
    await acceptUsual();
    await acceptUsual();
    const leader = await acceptUsual();
    const shown = leader
      .lines()
      .map(({ text }) => text)
      // Делят текст по пробелу: он и пропадает на границе сообщений.
      .join(' ');
    expect(shown).toContain('4. Длинная');
    expect(long.filter((one) => !shown.includes(one))).toEqual([]);
  });

  it('длинный проект — несколькими сообщениями, ни слова не теряет', async () => {
    const long = Array.from({ length: 300 }, (_, no) => `Получим ${no + 1}.`);
    service.replace(
      [OWNED],
      [{ ...theProject(POLIS_ID), result: long.join(' ') }],
    );
    await addGoals(PROJECT, [
      ...GOALS,
      ...['a', 'b', 'c', 'd'].map((id) =>
        goal(testUuid(id), `${id} ${'имя '.repeat(25).trim()}`),
      ),
    ]);
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    await leader.press('1. u7-dev');

    const parts = leader.lines().map(({ text }) => text);
    const shown = parts.join(' ');
    expect(parts.filter((text) => text.includes('Получим'))).not.toHaveLength(
      1,
    );
    expect(long.filter((one) => !shown.includes(one))).toEqual([]);
    expect(leader.last().text).toContain('2. 🎯 Проекты · ждёт твоей приёмки');
    expect(leader.labels()).toContain('Ещё о проекте');
  });

  it.each([
    ['принимает', ['Принять', 'След. ▶️', 'Да']],
    ['возвращает', ['Вернуть', 'Не готово.']],
    ['меняет имя', ['Имя', 'Другое', 'Без причины', '✅ Отправить']],
  ])(
    'проект ушёл в другую компанию, пока %s, — к списку',
    async (what, way) => {
      const leader = await opened();
      if (what === 'меняет имя') {
        await leader.press('Назад');
        await leader.press('Ещё о проекте');
        await leader.press('Изменить');
      }
      const other = company({
        polisId: testUuid('gis-expert'),
        name: 'gis-expert',
        leader: { personId: testUuid('dana'), name: 'Дана' },
      });
      service.replace([OWNED, other], [theProject(other.polisId, 'dana')]);
      await addGoals(PROJECT, GOALS, 'dana');
      for (const step of way) {
        await (leader.labels().includes(step) ? leader.press(step) : say(step));
      }

      expect(leader.last().text).toContain(
        'Проект теперь не у нашей компании, ничего не записано.',
      );
      expect(leader.labels()).toEqual(['Завести проект', 'Назад']);
    },
  );

  it('целей больше нет — ничего не записано, проект открывается без них', async () => {
    const leader = await opened();
    service.replace([OWNED], [theProject(POLIS_ID)]);
    await acceptUsual();
    expect(leader.last().text).toContain('ничего не записано');
    await say('/start');
    await leader.press('Дела');
    await leader.press('1. u7-dev');
    expect(leader.last().text).toContain('Целей и задач пока нет.');
    await leader.press('Ещё о проекте');
    expect(leader.labels()).not.toContain('Все цели');
  });

  it('проект отдали другому, пока думал, — решает он', async () => {
    const leader = await opened();
    await leader.press('Принять');
    await elsewhere(
      AssignManagerUcDef.command({
        projectId: PROJECT,
        managerId: testUuid('nurlan'),
        reason: 'Дальше ведёт Нурлан.',
      }),
    );
    await leader.press('След. ▶️');
    await leader.press('Да');
    expect(leader.last().text).toContain('решает теперь другой');
    expect(leader.last().text).toContain('Сдана, ждёт приёмки');
    expect(leader.labels()).not.toContain('Принять');
  });

  it('чужой видит цель, но не кнопки решения', async () => {
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const guest = world.person('saule');
    await guest.press('Дела');
    await guest.press('1. u7-dev');
    await guest.press('1. 🎯 Приёмная — ждёт приёмки');
    expect(guest.last().text).toContain('Сдана, ждёт приёмки');
    expect(guest.labels()).not.toContain('Принять');
    expect(guest.labels()).not.toContain('Вернуть');
  });

  it('цели не прочитать — карточка проекта рисуется, где пробел — сказано', async () => {
    service.faults.set(ListNestedGoalsUcDef.name, 'refused');
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    await leader.press('1. u7-dev');
    expect(leader.last().text).toContain('Ведёт: Нурболат');
    expect(leader.last().text).toContain('Цели сейчас не открываются');
    expect(leader.last().text).toContain('Принято целей: 0 из 2');
    await leader.press('Ещё о проекте');
    await leader.press('Все цели');
    expect(leader.last().text).toContain('Цели сейчас не открываются');
  });
});

describe('цель внутри цели', () => {
  const INNER = testUuid('inner');
  const DEEP = testUuid('deep');
  beforeEach(() =>
    addGoals(PROJECT, [
      {
        ...goal(testUuid('outer'), 'Оплата'),
        step: 'started',
        goals: [
          {
            ...goal(INNER, 'Договор'),
            step: 'started',
            goals: [goal(DEEP, 'Подпись')],
          },
        ],
      },
    ]),
  );
  /** От «Старта» до самой глубокой; и у остановленного проекта тоже. */
  const inside = async () => {
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    await leader.press('1. u7-dev');
    await leader.press('Ещё о проекте');
    await leader.press('Все цели');
    for (const name of ['3. Оплата', '1. 🎯 Договор', '1. 🎯 Подпись']) {
      await pressRow(leader, name);
    }
    return leader;
  };

  it('войти до дна, принять и вернуться к внешней', async () => {
    const leader = await inside();
    expect(leader.last().text).toContain('1. Подпись');
    expect(leader.last().text).toContain(
      '📁 u7-dev ›\n🎯 Оплата ›\n🎯 Договор ›\n🎯 1. Подпись',
    );

    await acceptUsual();
    expect(leader.last().text).toContain('цель «Подпись» принята');

    await leader.press('К цели');
    expect(leader.last().text).toContain('1. Договор');
    expect(leader.last().text).toContain('Принято целей: 1 из 1');
    await leader.press('К цели');
    expect(leader.last().text).toContain('3. Оплата');
    expect(leader.labels()).not.toContain('К цели');
    await leader.press('Назад');
    expect(leader.last().text).toContain('u7-dev. Все цели');
    await leader.press('К проекту');
    expect(leader.last().text).toContain('Бот компании.');
  });

  it('проект остановили — у каждой видно, на чём стояла', async () => {
    await elsewhere(
      StopProjectUcDef.command({ projectId: PROJECT, reason: 'Передумали.' }),
    );
    const leader = await inside();
    expect(leader.last().text).toContain('Остановлена, сдана, но не принята');
    expect(leader.labels()).not.toContain('Принять');
    await leader.press('К цели');
    expect(leader.last().text).toContain('Остановлена, не закончена');
  });
});

describe('задачи цели', () => {
  const addTask = (goalId: string, text: string) =>
    elsewhere(
      CreateTaskUcDef.command({
        polisId: POLIS_ID,
        goalId,
        text,
        personIds: [testUuid('nurbolat')],
      }),
    );

  it('цель → задача → к цели → все дела', async () => {
    const login = testUuid('login');
    await addGoals(PROJECT, [{ ...goal(login, 'Вход'), step: 'started' }]);
    await addTask(login, 'Проверить вход');
    await addTask(login, 'Ответить на письма');
    const leader = await opened();
    await leader.press('Все цели');
    await leader.press('3. Вход — в работе');
    expect(leader.last().text).toContain('Сделано задач: 0 из 2');
    expect(leader.last().text).toContain('Ответить на письма · ');

    const label = leader.labels().find((one) => one.includes('Проверить вход'));
    await leader.press(label ?? 'Проверить вход');
    expect(leader.last().text).toContain(
      '📁 u7-dev ›\n🎯 Вход ›\nПроверить вход',
    );
    expect(leader.labels()).toContain('Действия');

    await leader.press('К цели');
    expect(leader.last().text).toContain('3. Вход');
    await leader.press('Все дела');
    expect(leader.last().text).toContain(
      '1. 📁 u7-dev\n   ждут приёмки: 2, в работе: 1',
    );
  });

  it('«Дела» → проект → цель → задача → «Все дела» → «Опции» → «Дела»', async () => {
    const login = testUuid('login');
    await addGoals(PROJECT, [{ ...goal(login, 'Вход'), step: 'started' }]);
    await addTask(login, 'Проверить вход');
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    await leader.press('Опции');
    await leader.press('По сроку');
    await leader.press('1. u7-dev');
    await leader.press('3. 🎯 Вход — в работе');
    await pressRow(leader, '– Проверить вход');
    expect(leader.last().text).toContain('🎯 Вход ›\nПроверить вход');

    await leader.press('Все дела');
    expect(leader.last().text).toContain('1. 📁 u7-dev');
    await leader.press('Опции');
    expect(leader.last().text).toContain('Порядок: по сроку');
    await leader.press('По приоритету');
    expect(leader.last().text).toContain('1. 📁 u7-dev');
    expect(leader.labels()).toEqual([
      'Кого ждут дела · 3',
      '1. u7-dev',
      'Завести проект',
      'Опции',
      'Назад',
    ]);
  });

  it('«Дела» → «Кого ждут дела» → задача → «К цели» → «Все дела» → «Текущие» → задача → «К «Текущим»»', async () => {
    const login = testUuid('login');
    await addGoals(PROJECT, [{ ...goal(login, 'Вход'), step: 'started' }]);
    await addTask(login, 'Проверить вход');
    await elsewhere(
      CreateTaskUcDef.command({
        polisId: POLIS_ID,
        text: 'Заказать стулья',
        personIds: [testUuid('nurbolat')],
      }),
    );
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    expect(leader.last().text).toContain('Ждут приёмки или исполнителя: 4\n');
    expect(leader.last().text).toContain('Текущие — мелкое вне проектов: 1\n');
    expect(leader.labels().slice(0, 3)).toEqual([
      'Кого ждут дела · 4',
      'Текущие · 1',
      '1. u7-dev',
    ]);

    await leader.press('Кого ждут дела · 4');
    expect(leader.last().text).toContain('Ждёт тебя\n• 🎯 ');
    expect(leader.last().text).toContain('u7-dev › Вход');
    const label = leader.labels().find((one) => one.includes('Проверить вход'));
    await leader.press(label ?? 'Проверить вход');
    expect(leader.last().text).toContain('📁 u7-dev ›\n🎯 Вход ›\nПроверить');
    await leader.press('К цели');
    expect(leader.last().text).toContain('🎯 3. Вход');

    await leader.press('Все дела');
    await leader.press('Текущие · 1');
    expect(leader.last().text).toContain('Задачи\n• Заказать стулья · ');
    await pressRow(leader, 'Заказать стулья');
    expect(leader.last().text).toStartWith('Заказать стулья\n');
    await leader.press('К «Текущим»');
    expect(leader.last().text).toStartWith('Текущие\n');
  });

  it('приняли цель — из «Кого ждут дела» и из числа она ушла', async () => {
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    await leader.press('Кого ждут дела · 2');
    const first = leader.labels()[0] ?? '';
    await leader.press(first);
    await acceptUsual();
    await leader.press('Все дела');
    await leader.press('Кого ждут дела · 1');
    const name = first.replace('🎯 ', '');
    expect(leader.last().text).not.toContain(name);
  });

  it('проект → цель → задача и назад → «Ещё о проекте» → «История»', async () => {
    const login = testUuid('login');
    await addGoals(PROJECT, [{ ...goal(login, 'Вход'), step: 'started' }]);
    await addTask(login, 'Проверить вход');
    await addTask(PROJECT, 'Купить домен');
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    await leader.press('1. u7-dev');
    expect(leader.last().text).toContain('Задачи\n– Купить домен · ');
    expect(leader.last().text).toMatch(
      /3\. 🎯 Вход · в работе\n +– Проверить вход · /,
    );

    await leader.press('3. 🎯 Вход — в работе');
    await pressRow(leader, '– Проверить вход');
    expect(leader.labels()).toContain('Действия');
    await leader.press('К цели');
    expect(leader.last().text).toContain('🎯 3. Вход');
    await leader.press('К проекту');
    expect(leader.last().text).toContain('📁 u7-dev\n');
    await leader.press('Ещё о проекте');
    await leader.press('История');
    expect(leader.last().text).toContain('u7-dev. История изменений');

    // Задача прямо в проекте открывается со своей строки.
    await leader.press('Назад');
    await leader.press('К проекту');
    await pressRow(leader, '– Купить домен');
    expect(leader.last().text).toContain('📁 u7-dev ›\nКупить домен');
  });

  it('проект → «Всё дерево» → вторая страница → задача → «К цели»', async () => {
    const login = testUuid('login');
    const first = testUuid('first');
    await addGoals(PROJECT, [
      {
        ...goal(login, 'Вход'),
        step: 'started',
        goals: [goal(testUuid('button'), 'Кнопка')],
      },
    ]);
    // Завели последней, а по плану она первая: номера обязаны сдвинуться.
    await elsewhere(
      AddGoalUcDef.command({
        ...{ goalId: PROJECT, projectId: first, name: 'Макет' },
        ...{ result: 'Видно, что делаем', before: RECEPTION },
      }),
    );
    for (const no of [1, 2, 3, 4]) await addTask(PROJECT, `Дело ${no}`);
    await addTask(login, 'Проверить вход');
    await say('/start');
    const leader = world.person('nurbolat');
    await leader.press('Дела');
    await leader.press('1. u7-dev');
    expect(leader.last().text).toContain('4. 🎯 Вход · в работе');
    await leader.press('Всё дерево');
    expect(leader.last().text).toStartWith('📁 u7-dev ›\nВсё дерево\n');
    expect(leader.last().text).toContain(
      '1. 🎯 Макет · впереди\n2. 🎯 Приёмная · ждёт твоей приёмки\n3. 🎯 Проекты · ждёт твоей приёмки\n4. 🎯 Вход · в работе',
    );

    await leader.press('Ещё дела');
    expect(leader.last().text).toContain('Внутри: 4. 🎯 Вход\n');
    expect(leader.last().text).toContain('4.1. 🎯 Кнопка · ');
    await pressRow(leader, '– Проверить вход');
    expect(leader.last().text).toContain('🎯 Вход ›\nПроверить вход');
    await leader.press('К цели');
    expect(leader.last().text).toContain('🎯 4. Вход');
  });
});

it('цель закрыло приложение — «сделана», а не «принята»', async () => {
  const closer = new HttpCommandTransport({
    url: service.url,
    app: 'u7-dev',
    logger: new MemoryLogger(),
  });
  expectOk(
    await closer.send(
      ProjectsModuleDef.name,
      CompleteProjectUcDef.command({ projectId: RECEPTION, words: 'Влили.' }),
      new SystemCaller<AppUser>({ kind: 'job', module: 'company', name: 'x' }),
      Trace.fromRequest({ requestId: 'r-1' }),
    ),
  );
  await say('/start');
  const leader = world.person('nurbolat');
  await leader.press('Дела');
  await leader.press('1. u7-dev');
  expect(leader.last().text).toContain('Закрыто: целей 1');
  expect(leader.last().text).not.toContain('Приёмная');
  await leader.press('Ещё о проекте');
  await leader.press('Все цели');
  await leader.press('1. Приёмная — сделана');
  expect(leader.last().text).toContain('Сделана');
  expect(leader.last().text).not.toContain('Принята');
  expect(leader.last().text).toContain('Чем кончилось\nВлили.');
  expect(leader.labels()).not.toContain('Принять');
  await leader.press('История');
  expect(leader.last().text).toContain('Чем кончилось: Влили.');
  expect(leader.last().text).not.toContain('Слова приёмки');
});
