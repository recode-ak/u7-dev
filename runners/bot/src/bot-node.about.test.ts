import { afterEach, describe, expect, it } from 'bun:test';
import { type BotWorld, botWorld, sayAs } from './bot-world.fixture';

// Путь Нурлана: что за компания, как здесь работают и зовут ли его. Каждая
// страница «Старта» открывается, «Назад» возвращает туда, откуда ушли.

let world: BotWorld;
afterEach(() => world.cleanup());

const start = async () => {
  world = await botWorld(() => ({ people: [] }));
  await sayAs(world, 'saule', { first_name: 'Сауле' });
  return world.person('saule');
};

describe('страницы «Приёмной»', () => {
  it('«Старт» ведёт на все страницы, по две кнопки в ряд', async () => {
    const saule = await start();

    const rows = saule
      .last()
      .keyboard.map((row) => row.map(({ text }) => text));
    expect(rows).toEqual([
      ['О компании', 'Хочу заказать'],
      ['Работать у нас', 'Как мы работаем'],
      ['Руководитель', 'Что обо мне записано'],
    ]);
  });

  it('«Работать у нас» → «О компании» → «Руководитель» и обратно', async () => {
    const saule = await start();

    await saule.press('Работать у нас');
    expect(saule.last().text).toStartWith(
      'Работать у нас\n\nОпыта нет — это не помеха.',
    );
    await saule.press('О компании');
    expect(saule.last().text).toStartWith('u7-dev\nДелаем приложения');
    expect(saule.last().text).toContain(
      '\nВ компании 2 человека: Нурболат, Нурлан\n',
    );
    await saule.press('Руководитель');
    await saule.press('Назад');
    expect(saule.last().text).toStartWith('u7-dev\n');
    await saule.press('Назад');
    expect(saule.last().text).toStartWith('Работать у нас\n\n');
  });

  it('«Хочу заказать» → «Как мы работаем»: как платят и когда называют сумму', async () => {
    const saule = await start();

    await saule.press('Хочу заказать');
    await saule.press('Как мы работаем');

    expect(saule.last().text).toContain('Платишь помесячно');
    expect(saule.last().text).toContain('договоримся о ней до начала работы');
    expect(saule.labels()).toEqual(['Руководитель', 'Назад']);
  });
});
