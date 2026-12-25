import { afterEach, describe, expect, it } from 'bun:test';
import {
  type BotWorld,
  botWorld,
  LEADER,
  leaderWrites,
  sayAs,
} from './bot-world.fixture';

// Пути до живого человека: заказчик и тот, кто ищет работу. Строки сбоев —
// order-contact.scode.test.ts, тексты — reception-chat.views.test.ts.

let world: BotWorld;
afterEach(() => world.cleanup());

describe('дойти до контактов', () => {
  it('заказчик и тот, кто ищет работу, — каждый своей страницей', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    await leaderWrites(world, {
      Приглашение: 'Я Нурболат, пиши мне.',
      Телефон: '+70000000000',
    });
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    const contacts = 'Telegram: @0_nurbolat\nТелефон: +70000000000';
    await saule.press('Приёмная');
    await saule.press('Хочу заказать');
    await saule.press('Обсудить заказ');
    expect(saule.last().text).toStartWith(
      'Обсудить заказ\n\nПо заказам ответит Нурболат. Пиши в личку или звони',
    );
    expect(saule.last().text).toContain(contacts);

    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Хочу заказать\n');
    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Приёмная\n');
    await saule.press('Работать у нас');
    await saule.press('Обсудить работу');
    expect(saule.last().text).toStartWith('Обсудить работу\n');
    expect(saule.last().text).toContain(contacts);
  });

  it('«Руководитель»: приглашение, контакты и куда идти дальше', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    await saule.press('Приёмная');
    await saule.press('Руководитель');

    expect(saule.last().text).toStartWith('Привет! Я Нурболат,');
    expect(saule.last().text).toEndWith('Telegram: @0_nurbolat');
    expect(saule.labels()).toEqual([
      'Обсудить заказ',
      'Обсудить работу',
      'Назад',
    ]);
  });
});
