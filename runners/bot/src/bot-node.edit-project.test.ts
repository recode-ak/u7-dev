import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  sayAs,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// Путь «Изменить» целиком, open-polis — за настоящим HTTP.

let world: BotWorld;
let service: PolisService;
beforeEach(async () => {
  service = new PolisService([COMPANY]);
  world = await botWorld(() => ({ people: [LEADER] }), {
    url: service.url,
    app: 'u7-dev',
  });
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

const FROM = { first_name: 'Нурболат', username: '0_nurbolat' };
const say = (text: string) => sayAs(world, 'nurbolat', FROM, text);

/** Руководитель завёл проект для пекарни и открыл «Изменить». */
const editing = async (name = 'Сайт пекарни') => {
  await say('/start');
  const leader = world.person('nurbolat');
  await leader.press('Проекты');
  await leader.press('Завести проект');
  for (const text of [name, 'Заказы с сайта.', 'Пекарня', '15.07.2027']) {
    await say(text);
  }
  await leader.press('✅ Отправить');
  await leader.press('Изменить');
  return leader;
};

describe('«Изменить»', () => {
  it('срок: видно нынешнее, спрашивает только срок и причину', async () => {
    const leader = await editing();
    expect(leader.last().text).toContain('Срок: 15 июля 2027');
    expect(leader.last().text).toContain('Прежнее останется в истории.');

    await leader.press('Срок');
    expect(leader.last().text).toContain('Шаг 1/2');
    expect(leader.last().text).toContain('Сейчас: 15.07.2027');
    await say('20.08.2027');
    expect(leader.last().text).toContain('Почему меняем?');
    await say('Ждём камеру.');
    expect(leader.last().text).toContain('Срок: 20.08.2027');
    expect(leader.last().text).toContain('Причина: Ждём камеру.');
    await leader.press('✅ Отправить');

    const { text } = leader.last();
    expect(text).toContain('Готово, изменил.');
    expect(text).toContain('Срок: 20 августа 2027');
    expect(text).toContain('Заказчик: Пекарня');
  });

  it('заказчика убирают: предупреждение до ввода, строки больше нет', async () => {
    const leader = await editing();
    await leader.press('Заказчик');
    expect(leader.last().text).toContain('Имя увидят все');
    await leader.press('Очистить');
    await leader.press('Делаем для себя');
    await say('Делаем для себя.');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Готово, изменил.');
    expect(leader.last().text).not.toContain('Пекарня');
  });

  it('имя занято — снова имя, причина цела', async () => {
    await editing('Бот кофейни');
    const leader = await editing();
    await leader.press('Имя');
    await say('бот кофейни');
    await say('Так зовём.');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Такое имя уже есть');
    await say('Сайт булочной');
    expect(leader.last().text).toContain('Сейчас: Так зовём.');
    await leader.press('След. ▶️');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Сайт булочной');
  });

  it('то же самое — «так уже и записано»', async () => {
    const leader = await editing();
    await leader.press('Результат');
    await say('Заказы с сайта.');
    await say('Проверяю.');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Так уже и записано.');
  });

  it('записал, но ответ не дошёл — «не знаю», мастер закрыт', async () => {
    const leader = await editing();
    await leader.press('Имя');
    await say('Сайт булочной');
    await say('Так зовём.');
    service.faults.set('changeProject', 'lost');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Не знаю, записалось ли.');
    expect(leader.last().text).not.toContain('Готово');
    expect(leader.labels()).not.toContain('✅ Отправить');
  });

  it('посторонний «Изменить» не видит, а в «Истории» — что, кто и почему', async () => {
    const leader = await editing();
    await leader.press('Срок');
    await say('20.08.2027');
    await say('Ждём камеру.');
    await leader.press('✅ Отправить');

    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    await saule.press('Проекты');
    expect(saule.last().text).toContain('Сайт пекарни');
    expect(saule.labels()).not.toContain('Изменить');

    await saule.press('История');
    const { text } = saule.last();
    expect(text).toContain(', Нурболат');
    expect(text).toContain('Срок: 20 августа 2027\nБыло: 15 июля 2027');
    expect(text).toContain('Причина: Ждём камеру.');
    expect(text.indexOf('Срок:')).toBeLessThan(text.indexOf('Проект заведён'));
    await saule.press('Назад');
    expect(saule.last().text).toContain('Ведёт: Нурболат');
  });
});
