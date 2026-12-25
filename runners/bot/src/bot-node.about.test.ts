import { afterEach, describe, expect, it } from 'bun:test';
import { type BotWorld, botWorld, sayAs } from './bot-world.fixture';

// Путь Нурлана: что за компания, как здесь работают и зовут ли его. Каждая
// страница «Приёмной» открывается, «Назад» возвращает туда, откуда ушли.

let world: BotWorld;
afterEach(() => world.cleanup());

const start = async () => {
  world = await botWorld(() => ({ people: [] }));
  await sayAs(world, 'saule', { first_name: 'Сауле' });
  const saule = world.person('saule');
  await saule.press('Приёмная');
  return saule;
};

describe('страницы «Приёмной»', () => {
  it('«Приёмная» ведёт на все страницы, по две кнопки в ряд', async () => {
    const saule = await start();

    const rows = saule
      .last()
      .keyboard.map((row) => row.map(({ text }) => text));
    expect(rows).toEqual([
      ['О компании', 'Как мы работаем'],
      ['Хочу заказать', 'Работать у нас'],
      ['Руководитель', 'Проекты'],
      ['Назад'],
    ]);
  });

  it('«Работать у нас» → «О компании» → «Руководитель» и обратно', async () => {
    const saule = await start();

    await saule.press('Работать у нас');
    expect(saule.last().text).toStartWith(
      'Работать у нас\n\nЗаказы у нас настоящие',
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

    expect(saule.last().text).toContain('Платишь по часовой ставке');
    expect(saule.last().text).toContain(
      'договариваемся с тобой о цене и сроке',
    );
    expect(saule.labels()).toEqual([
      'Обсудить заказ',
      'Обсудить работу',
      'О компании',
      'Назад',
    ]);
  });
});
