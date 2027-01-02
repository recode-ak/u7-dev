import { afterEach, describe, expect, it } from 'bun:test';
import { type BotWorld, botWorld, COMPANY, sayAs } from './bot-world.fixture';

// Проекты без проектов и без open-polis. Обычный путь — dev/projects-case.

let world: BotWorld;
afterEach(() => world.cleanup());

const openProjects = async () => {
  await sayAs(world, 'saule', { first_name: 'Сауле' });
  const saule = world.person('saule');
  await saule.press('Дела');
  return saule;
};

describe('«Дела»', () => {
  it('проектов нет — бот так и говорит и даёт контакты', async () => {
    world = await botWorld(() => ({ people: [] }));

    const saule = await openProjects();

    expect(saule.last().text).toContain('Проектов пока нет');
    expect(saule.labels()).toEqual(['Хочу заказать', 'Назад']);

    await saule.press('Хочу заказать');
    expect(saule.last().text).toStartWith('Хочу заказать\n');
    await saule.press('Обсудить заказ');
    expect(saule.last().text).toStartWith('Обсудить заказ\n');
  });

  it('open-polis молчит — мягкая строка; ожил — проекты снова видны', async () => {
    const source = { companies: [COMPANY], down: true };
    world = await botWorld(() => ({ people: [] }), source);

    const saule = await openProjects();
    expect(saule.last().text).toBe(
      'Дела\n\nПроекты сейчас не открываются, загляни чуть позже.',
    );

    source.down = false;
    expect((await openProjects()).last().text).toContain('Проектов пока нет');
  });
});
