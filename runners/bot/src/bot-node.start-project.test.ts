import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { company } from 'open-polis/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  POLIS_ID,
  pressDeed,
  sayAs,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// Путь «Завести проект» целиком, с настоящим open-polis в памяти.

let world: BotWorld;
afterEach(() => world.cleanup());

/** Та же компания, но руководит Нурлан. */
const NOT_HIS = company({
  polisId: POLIS_ID,
  name: 'u7-dev',
  description: 'Делаем приложения для Уральска.',
  leader: { personId: testUuid('nurlan'), name: 'Нурлан' },
  members: [{ personId: testUuid('nurbolat'), name: 'Нурболат', voice: false }],
});

const FROM = { first_name: 'Нурболат', username: '0_nurbolat' };
const say = (text: string) => sayAs(world, 'nurbolat', FROM, text);

const opened = async () => {
  await say('/start');
  const leader = world.person('nurbolat');
  await leader.press('Дела');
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
    expect(text).toContain('Ведёт Нурболат · срок 15 июля 2027');
    await leader.press('Ещё о проекте');
    expect(leader.last().text).toContain('Заказчик: Пекарня');

    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    await saule.press('Дела');
    await pressDeed(saule, 'Сайт пекарни');
    expect(saule.last().text).toContain('Сайт пекарни');
    // На странице — только о проекте, заказ обсуждают из списка.
    expect(saule.labels()).toEqual(['Ещё о проекте', 'Все дела', 'Назад']);
    await saule.press('Все дела');
    expect(saule.labels()).toContain('Хочу заказать');
    expect(saule.labels()).not.toContain('Завести проект');
  });

  it('имя занято — снова имя, остальное цело', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    await (await filled('Сайт пекарни')).press('✅ Отправить');

    const leader = await opened();
    await leader.press('Завести проект');
    for (const text of ['сайт пекарни', 'Заявки с сайта.', 'Кофейня']) {
      await say(text);
    }
    await say('31.02.2027');
    expect(leader.last().text).toContain('Шаг 4/4: Срок');
    await say('15.07.2027');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Такое имя уже есть');

    await say('Сайт кофейни');
    expect(leader.last().text).toContain('Сейчас: Заявки с сайта.');
    await leader.press('След. ▶️');
    expect(leader.last().text).toContain('Сейчас: Кофейня');
    await leader.press('След. ▶️');
    await leader.press('След. ▶️');
    await leader.press('✅ Отправить');
    const { text } = leader.last();
    expect(text).toContain('Сайт кофейни');
    await leader.press('Ещё о проекте');
    expect(leader.last().text).toContain('Заявки с сайта.');
    expect(leader.last().text).toContain('Заказчик: Кофейня');
    expect(leader.last().text).toContain('Срок: 15 июля 2027');
  });
});

describe('«Завести проект», open-polis подвёл или сменился руководитель', () => {
  let service: PolisService;
  beforeEach(async () => {
    service = new PolisService([COMPANY]);
    world = await botWorld(() => ({ people: [LEADER] }), {
      url: service.url,
      app: 'u7-dev',
    });
  });
  afterEach(() => service.stop());

  it('записал, но ответ не дошёл — «не знаю», мастер закрыт, проект в списке', async () => {
    const leader = await filled('Сайт пекарни');
    service.faults.set('createProject', 'lost');
    await leader.press('✅ Отправить');

    expect(leader.last().text).toContain('Не знаю, записалось ли.');
    expect(leader.last().text).not.toContain('Готово');
    expect(leader.labels()).not.toContain('✅ Отправить');

    service.faults.clear();
    await world.clock('+1m');
    expect((await opened()).last().text).toContain('Сайт пекарни');
  });

  it('молчит до записи — мастер цел, позже отправляется', async () => {
    const leader = await filled('Сайт пекарни');
    service.faults.set('getPolis', 'refused');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('ничего не записано');
    expect(leader.labels()).toContain('✅ Отправить');

    service.faults.clear();
    await world.clock('+1m');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Готово, проект уже видят все.');
  });

  it('право не узнать — не говорит, что человек не координатор', async () => {
    const leader = await opened();
    service.faults.set('getPolis', 'refused');
    await leader.press('Завести проект');
    expect(leader.last().text).toContain('загляни чуть позже');
    expect(leader.last().text).not.toContain('только координатор');
  });

  it('право ушло посреди мастера — отказ, проекта нет', async () => {
    const leader = await filled('Сайт пекарни');
    service.replace([NOT_HIS]);
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('только координатор');
    expect((await opened()).last().text).not.toContain('Сайт пекарни');
    expect(leader.labels()).not.toContain('Завести проект');
  });
});
