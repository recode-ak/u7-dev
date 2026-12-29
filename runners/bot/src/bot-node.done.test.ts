import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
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

// «Сделано мной» целиком: экраны — пакета open-polis, вход и имя
// приложения — наши. Сервис за HTTP, как на сервере.

let world: BotWorld;
let service: PolisService;
beforeEach(async () => {
  service = new PolisService(
    [company({ ...COMPANY, ownerApp: 'u7-dev' })],
    [
      project({
        projectId: testUuid('u7-dev-project'),
        polisId: POLIS_ID,
        name: 'Бот',
        result: 'Бот компании.',
        manager: testUuid('nurbolat'),
      }),
    ],
  );
  world = await botWorld(() => ({ people: [LEADER] }), {
    url: service.url,
    app: 'u7-dev',
  });
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

const say = (text: string) =>
  sayAs(world, 'nurbolat', { first_name: 'Нурболат' }, text);
const leader = () => world.person('nurbolat');
const press = async (...buttons: readonly string[]) => {
  for (const button of buttons) await leader().press(button);
};
const record = async (text: string) => {
  await say('/start');
  await press('Сделано мной', 'Записать сделанное', 'Бот', 'Записать');
  await say(text);
};

describe('«Сделано мной»', () => {
  it('записал со «Старта» — запись в списке', async () => {
    await record('Починил сборку.');
    expect(leader().last().text).toContain('Записано.');
    expect(leader().last().text).toContain('Где: u7-dev · цель «Бот»');

    await press('К записям');
    expect(leader().last().text).toContain('цель «Бот» — Починил сборку.');
  });

  it('исправил, потом стёр: слов больше нет', async () => {
    await record('Починил сборку.');
    await press('Исправить текст');
    await say('Починил сборку и тесты.');
    expect(leader().last().text).toContain('Сделано: Починил сборку и тесты.');

    await press('Стереть');
    // Собранный итог дня не меняется: об этом — до ответа, а не после.
    expect(leader().last().text).toContain(
      'В собранном итоге дня пересказ останется',
    );

    await press('Да');
    expect(leader().last().text).toContain('Запись стёрта');
    expect(leader().last().text).not.toContain('Починил');
  });

  it('polis не ответил — написанное цело, повтор второй записи не заводит', async () => {
    service.faults.set('writeReport', 'lost');
    await record('Починил сборку.');
    expect(leader().last().text).not.toContain('Записано.');
    expect(leader().last().text).toContain('Починил сборку.');

    service.faults.clear();
    await press('✅ Отправить', 'К записям');
    expect(
      leader()
        .last()
        .text.match(/Починил сборку\./g),
    ).toHaveLength(1);
  });

  it('команда /done — тот же список; не прочитать — так и сказано', async () => {
    await say('/done');
    expect(leader().last().text).toContain('Записей нет.');

    service.faults.set('listPersonReports', 'newer');
    await say('/done');
    expect(leader().last().text).toContain('Список сейчас не открывается.');
  });

  it('посторонний кнопки на «Старте» не видит', async () => {
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    expect(world.person('saule').labels()).toContain('Проекты');
    expect(world.person('saule').labels()).not.toContain('Сделано мной');
  });
});
