import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import { type BotWorld, botWorld, PERSONS, sayAs } from './bot-world.fixture';

// Путь Сауле до переписки с руководителем: «Старт» → «Приёмная» →
// «Хочу заказать» → «Руководитель» → ник и телефон, и «Назад» до «Старта». Строки сбоев —
// leader.scode.test.ts, тексты — reception-chat.views.test.ts.

const LEADER = person({
  uuid: testUuid('nurbolat'),
  name: 'Нурболат',
  telegramId: PERSONS.nurbolat.telegram,
  nick: '0_nurbolat',
});

let world: BotWorld;
afterEach(() => world.cleanup());

describe('написать руководителю', () => {
  it('со «Старта» через «Хочу заказать»; «Назад» — тем же путём', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    await saule.press('Приёмная');
    await saule.press('Хочу заказать');
    expect(saule.last().text).toStartWith('Хочу заказать\n\nРасскажи о своей');
    expect(saule.last().text).toContain(
      'Написать в Telegram: @0_nurbolat\nПозвонить: +70000000000',
    );

    await saule.press('Руководитель');
    expect(saule.last().text).toStartWith('Я Нурболат,');
    expect(saule.last().text).toContain(
      'Telegram: @0_nurbolat\nТелефон: +70000000000',
    );
    expect(saule.labels()).toEqual(['Назад']);

    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Хочу заказать\n');
    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Приёмная\n');
    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Привет, Сауле!');
  });
});
