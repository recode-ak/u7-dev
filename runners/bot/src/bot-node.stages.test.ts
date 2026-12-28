import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  AcceptStageUcDef,
  AddStageUcDef,
  ProjectsModuleDef,
  StartStageUcDef,
  StopProjectUcDef,
  SubmitStageUcDef,
} from '@u7-dev/domain/projects/contract';
import { UserCaller } from 'dmg-core';
import { HttpCommandTransport, Trace } from 'dmg-core/app';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  POLIS_ID,
  sayAs,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// Приёмка в проекте для себя; open-polis — за настоящим HTTP.

const PROJECT = testUuid('u7-dev-project');
const FROM = { first_name: 'Нурболат', username: '0_nurbolat' };
const stage = (name: string) =>
  ({
    name,
    result: 'Обещали',
    check: 'Проверить',
    state: 'submitted',
  }) as const;

const theProject = (polisId: string, manager = 'nurbolat') =>
  project({
    projectId: PROJECT,
    polisId,
    name: 'u7-dev',
    result: 'Бот компании.',
    manager: testUuid(manager),
    stages: [stage('Приёмная'), stage('Проекты')],
  });

let world: BotWorld;
let service: PolisService;
beforeEach(async () => {
  service = new PolisService([COMPANY], [theProject(POLIS_ID)]);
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
  await leader.press('Проекты');
  await leader.press('Стадии');
  return leader;
};
/** То же действие мимо бота. */
const elsewhere = async (uc: string, input: object) => {
  const transport = new HttpCommandTransport({
    url: service.url,
    app: 'мимо бота',
    logger: new MemoryLogger(),
  });
  const sent = await transport.send(
    ProjectsModuleDef.name,
    { uc, input: { projectId: PROJECT, ...input } },
    new UserCaller({ uuid: testUuid('nurbolat') }),
    Trace.fromRequest({ requestId: crypto.randomUUID() }),
  );
  if (!sent.ok) throw new Error(sent.error.code);
};

/** «Принять» обычными словами, до конца. */
const acceptUsual = async () => {
  const leader = world.person('nurbolat');
  await leader.press('Принять');
  await leader.press('След. ▶️');
  await leader.press('Да');
  return leader;
};

describe('приёмка стадий', () => {
  it('без своих слов: предупреждает, пишет обычные, ведёт к следующей', async () => {
    const leader = await opened();
    expect(leader.last().text).toContain('1. Приёмная');

    await leader.press('Принять');
    expect(leader.last().text).toContain('запишем «Проверено, всё работает.»');
    await leader.press('След. ▶️');
    expect(leader.last().text).toContain('Отменить приёмку нельзя');
    await leader.press('Да');
    expect(leader.last().text).toContain('стадия «Приёмная» принята');
    expect(leader.last().text).toContain('2. Проекты');

    await leader.press('Все стадии');
    await leader.press('1. Приёмная — принята');
    expect(leader.last().text).toContain('Проверено, всё работает.');
  });

  it('приняли последнюю — остаёмся на ней', async () => {
    await opened();
    await acceptUsual();
    const leader = await acceptUsual();
    expect(leader.last().text).toContain('стадия «Проекты» принята');
    expect(leader.last().text).toContain('2. Проекты');
    expect(leader.labels()).not.toContain('Принять');
  });

  it('пока думал, решили без него — так и сказано', async () => {
    const leader = await opened();
    await leader.press('Принять');
    await elsewhere(AcceptStageUcDef.name, {
      stage: 1,
      words: 'Принято раньше.',
      basis: 'own',
    });
    await leader.press('След. ▶️');
    await leader.press('Да');
    expect(leader.last().text).toContain('Стадия уже не ждёт приёмки.');
    expect(leader.last().text).toContain('Принято раньше.');
  });

  it('проект закрыли — решать поздно', async () => {
    const leader = await opened();
    await leader.press('Принять');
    await elsewhere(StopProjectUcDef.name, { reason: 'Передумали.' });
    await leader.press('След. ▶️');
    await leader.press('Да');
    expect(leader.last().text).toContain('Проект уже закрыт');
    expect(leader.labels()).not.toContain('Принять');
  });

  it.each([
    ['отказал', 'refused'],
    ['ответ потерялся', 'lost'],
  ] as const)(
    'сервис %s — повторной кнопкой не врём',
    async (_title, fault) => {
      const leader = await opened();
      service.faults.set(AcceptStageUcDef.name, fault);
      await acceptUsual();
      expect(leader.last().text).toContain('Не знаю, записалось ли.');
      expect(leader.labels().includes('Принять')).toBe(fault === 'refused');
    },
  );

  it('длинная стадия под заметкой с длинным именем не теряет ни слова', async () => {
    const long = Array.from({ length: 300 }, (_, no) => `Обещаем ${no + 1}.`);
    const submitted = async (no: number, name: string, result: string) => {
      const stage = { stage: no };
      await elsewhere(AddStageUcDef.name, { name, result, check: 'Да' });
      await elsewhere(StartStageUcDef.name, stage);
      const said = { ready: 'Готово', where: 'Тут' };
      await elsewhere(SubmitStageUcDef.name, { ...stage, ...said });
    };
    await submitted(3, 'Имя '.repeat(110).trim(), 'Обещали');
    await submitted(4, 'Длинная', long.join(' '));

    await opened();
    await acceptUsual();
    await acceptUsual();
    const leader = await acceptUsual();
    const shown = leader
      .lines()
      .map(({ text }) => text)
      .join('\n');
    expect(shown).toContain('4. Длинная');
    expect(long.filter((one) => !shown.includes(one))).toEqual([]);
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
        await leader.press('Изменить');
      }
      const other = company({
        polisId: testUuid('gis-expert'),
        name: 'gis-expert',
        leader: { personId: testUuid('dana'), name: 'Дана' },
      });
      service.replace([COMPANY, other], [theProject(other.polisId, 'dana')]);
      for (const step of way) {
        await (leader.labels().includes(step) ? leader.press(step) : say(step));
      }

      expect(leader.last().text).toContain(
        'Проект теперь не у нашей компании, ничего не записано.',
      );
      expect(leader.labels()).toEqual(['Завести проект', 'Назад']);
    },
  );

  it.each([
    ['«Принять»', ['Принять', 'След. ▶️', 'Да']],
    ['«Вернуть»', ['Вернуть', 'Не готово.']],
  ])(
    'стадии ушли из проекта, пока нажимал %s, — не записано, проект открывается',
    async (_title, way) => {
      const leader = await opened();
      const { stages: _, ...bare } = theProject(POLIS_ID);
      service.replace([COMPANY], [bare]);
      for (const step of way) {
        await (leader.labels().includes(step) ? leader.press(step) : say(step));
      }
      expect(leader.last().text).toContain('Стадия уже не ждёт приёмки.');
      expect(leader.labels()).not.toContain('Принять');

      await say('/start');
      await leader.press('Проекты');
      expect(leader.last().text).toContain('u7-dev');
      expect(leader.labels()).not.toContain('Стадии');
      await leader.press('История');
      expect(leader.last().text).not.toContain('не открывается');
    },
  );
});
