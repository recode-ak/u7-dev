import { afterEach, describe, expect, it } from 'bun:test';
import { type BotWorld, LEADER, pressDeed, sayAs } from '../bot-world.fixture';
import { devWorld } from './dev-world.fixture';

let world: BotWorld;
afterEach(() => world.cleanup());

describe('учебные дела', () => {
  it('«Закрытые» пекарни: последнее закрытое первым, день у всех один', async () => {
    ({ world } = await devWorld([LEADER]));
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    await saule.press('Дела');
    await pressDeed(saule, 'Сайт пекарни');
    await saule.press('Закрытые · 10');

    const rows = [
      ...saule.last().text.matchAll(/^\d+\. (.+) · \S+ (\d+ .+)$/gm),
    ];
    expect(rows.map(([, name]) => name)).toEqual([
      '📌 Напечатать листовки с адресом сайта для покупателей в магазине',
      '🎯 Приложение для телефона',
      '🎯 Калькулятор калорий для каждой булки',
      '🎯 Разделы каталога',
      '📌 Найти фотографа',
      '📌 Составить список всего, что пекут',
      '📌 Отправлять то же самое ещё и в СМС',
      '📌 Отправить банку документы',
      '📌 Нарисовать кнопку «Оплатить»',
      '🎯 Форма заказа',
    ]);
    // Часы посева идут, но в другой день не уходят.
    expect(new Set(rows.map(([, , day]) => day)).size).toBe(1);
  });
});
