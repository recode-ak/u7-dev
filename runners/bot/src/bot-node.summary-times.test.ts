import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { testUuid, useTempDir } from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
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
import { PolisService } from './polis-service.fixture';

// «Когда собирают итоги» целиком: расписание хранит open-polis, меняет его
// организатор прямо из бота, одной строкой.

const SAULE = testUuid('saule');
const PLACE = { polisId: POLIS_ID, name: 'u7-dev' };
const TO = Date.UTC(2026, 11, 30);
const summary = {
  id: testUuid('summary-29'),
  polis: PLACE,
  day: '2026-12-29',
  from: TO - 24 * 60 * 60 * 1000,
  to: TO,
  timeZone: 'Asia/Oral',
  words: { text: 'Проект перенесён.' },
  made: 'model',
  missed: 0,
};

const dir = useTempDir('bot-summary-times-');
let world: BotWorld;
let service: PolisService;

beforeEach(async () => {
  service = new PolisService(
    [
      company({
        ...COMPANY,
        ownerApp: 'u7-dev',
        members: [{ personId: SAULE, name: 'Сауле', voice: true }],
      }),
    ],
    [
      project({
        projectId: testUuid('bakery'),
        polisId: POLIS_ID,
        name: 'Сайт пекарни',
        result: 'Заказы приходят с сайта.',
        manager: LEADER.uuid,
      }),
    ],
  );
  service.answers.set('listDaySummaries', { summaries: [summary], upTo: TO });
  world = await botWorld(
    () => ({
      people: [
        LEADER,
        person({
          uuid: SAULE,
          name: 'Сауле',
          telegramId: PERSONS.saule.telegram,
        }),
      ],
    }),
    { url: service.url, app: 'u7-dev' },
    undefined,
    undefined,
    dir(),
  );
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

const NAMES = { nurbolat: 'Нурболат', saule: 'Сауле' } as const;
const say = (who: keyof typeof NAMES, text?: string) =>
  sayAs(world, who, { first_name: NAMES[who] }, text);

const open = async (who: keyof typeof NAMES) => {
  await say(who);
  const human = world.person(who);
  await human.press('Проекты');
  await human.press('Ещё о проекте');
  await human.press('Опции');
  await human.press('Когда собирают итоги');
  return human;
};

describe('«Когда собирают итоги»', () => {
  it('обычное расписание; не организатор только смотрит', async () => {
    const saule = await open('saule');
    const { text } = saule.last();
    expect(text).toContain('Итог дня: каждый день в 5:00.');
    expect(text).toContain('Итог недели: по понедельникам в 9:00.');
    expect(text).toContain('Менять это может организатор компании.');
    expect(saule.labels()).not.toContain('Час итога дня');
  });

  it('организатор меняет час дня и день недели, повтор — «так и стоит»', async () => {
    const leader = await open('nurbolat');
    await leader.press('Час итога дня');
    await say('nurbolat', '6:00');
    expect(leader.last().text).toStartWith('Готово.');
    expect(leader.last().text).toContain('Итог дня: каждый день в 6:00.');

    await leader.press('День и час недели');
    await say('nurbolat', 'пятница');
    expect(leader.last().text).toContain('Не понял день и час.');
    await say('nurbolat', 'пт 18');
    expect(leader.last().text).toContain('Итог недели: по пятницам в 18:00.');

    await leader.press('День и час недели');
    await say('nurbolat', 'в пятницу в 18:00');
    expect(leader.last().text).toStartWith('Так уже и стоит.');
  });

  it('ответ потерялся — не врём, что записано', async () => {
    const leader = await open('nurbolat');
    service.faults.set('setWeekTime', 'lost');
    await leader.press('День и час недели');
    await say('nurbolat', 'вс 9');
    expect(leader.last().text).toStartWith('Не знаю, записалось ли.');
  });
});
