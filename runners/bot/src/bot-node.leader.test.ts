import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import { type BotWorld, botWorld, PERSONS, sayAs } from './bot-world.fixture';

// Путь Сауле до переписки с руководителем: «Старт» → «Хочу заказать» →
// «Руководитель» → ссылка наружу, и «Назад» до «Старта». Строки сбоев —
// leader.scode.test.ts, тексты — reception-chat.views.test.ts.

const LEADER = person({
  uuid: testUuid('nurbolat'),
  name: 'Нурболат',
  telegramId: PERSONS.nurbolat.telegram,
  nick: 'nurbolat_u7',
});

let world: BotWorld;
afterEach(() => world.cleanup());

describe('написать руководителю', () => {
  it('со «Старта» через «Хочу заказать»; «Назад» — тем же путём', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    await saule.press('Хочу заказать');
    expect(saule.last().text).toStartWith('Хочу заказать\nРасскажи о своей');

    await saule.press('Руководитель');
    expect(saule.last().text).toStartWith('Здравствуй! Я Нурболат,');
    expect(saule.last().keyboard.flat()).toContainEqual({
      text: 'Написать',
      url: 'https://t.me/nurbolat_u7',
    });

    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Хочу заказать\n');
    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Здравствуй, Сауле!');
  });
});
