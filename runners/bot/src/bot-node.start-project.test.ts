import { afterEach, describe, expect, it } from 'bun:test';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  sayAs,
} from './bot-world.fixture';

// Путь «Завести проект» целиком, с настоящим open-polis в памяти.

let world: BotWorld;
afterEach(() => world.cleanup());

const FROM = { first_name: 'Нурболат', username: '0_nurbolat' };
const say = (text: string) => sayAs(world, 'nurbolat', FROM, text);

const opened = async () => {
  await say('/start');
  const leader = world.person('nurbolat');
  await leader.press('Проекты');
  return leader;
};

/** Мастер до итога: заказчика нет, срока нет. */
const filled = async (name: string) => {
  const leader = await opened();
  await leader.press('Завести проект');
  await say(name);
  await say('Заказы приходят с сайта.');
  await leader.press('Делаем для себя');
  await leader.press('Без срока');
  return leader;
};

describe('«Завести проект»', () => {
  it('мастер ведёт по шагам, проект открывается и виден другим', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    const leader = await opened();
    expect(leader.last().text).toContain('Договорились о первом — заводи.');
    expect(leader.labels()).toEqual(['Завести проект', 'Назад']);

    await leader.press('Завести проект');
    expect(leader.last().text).toContain('Проект увидят все');
    await say('Сайт пекарни');
    expect(leader.last().text).toContain('заказы приходят с сайта');
    await say('Заказы приходят с сайта.');
    expect(leader.last().text).toContain('частная клиника');
    await say('Пекарня');
    expect(leader.last().text).toContain('01.06.2027');
    await say('15.07.2027');
    expect(leader.last().text).toContain('Итог');
    expect(leader.last().text).toContain('15.07.2027');
    await leader.press('✅ Отправить');

    const { text } = leader.last();
    expect(text).toContain('Готово, проект уже видят все. Ведёшь его ты.');
    expect(text).toContain('Сайт пекарни');
    expect(text).toContain('Заказчик: Пекарня');
    expect(text).toContain('Ведёт: Нурболат');

    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    await saule.press('Проекты');
    expect(saule.last().text).toContain('Сайт пекарни');
    expect(saule.labels()).not.toContain('Завести проект');
  });

  it('имя занято — снова имя, остальное цело', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    await (await filled('Сайт пекарни')).press('✅ Отправить');

    const leader = await filled('сайт пекарни');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Такое имя уже есть');

    await say('Сайт кофейни');
    for (const step of ['След. ▶️', 'Делаем для себя', 'Без срока']) {
      if (leader.labels().includes(step)) await leader.press(step);
    }
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Сайт кофейни');
    expect(leader.last().text).toContain('Заказы приходят с сайта.');
  });

  it('open-polis не ответил — «не знаю», мастер закрыт, повторить не зовёт', async () => {
    const source = { companies: [COMPANY], down: false };
    world = await botWorld(() => ({ people: [LEADER] }), source);
    const leader = await filled('Сайт пекарни');

    source.down = true;
    await leader.press('✅ Отправить');

    expect(leader.last().text).toContain('Не знаю, записалось ли.');
    expect(leader.last().text).not.toContain('Готово');
    expect(leader.labels()).not.toContain('✅ Отправить');
  });
});
