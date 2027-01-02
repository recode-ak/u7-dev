import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  ChangeProjectUcDef,
  ListProjectsUcDef,
  ProjectsModuleDef,
  StopProjectUcDef,
} from '@u7-dev/domain/projects/contract';
import { UserCaller } from 'dmg-core';
import { HttpCommandTransport, Trace } from 'dmg-core/app';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
import * as v from 'valibot';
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

/** Кто-то мимо бота сделал это с каждым проектом компании. */
const elsewhere = async (uc: string, change: object) => {
  const transport = new HttpCommandTransport({
    url: service.url,
    app: 'мимо бота',
    logger: new MemoryLogger(),
  });
  const send = async (uc: string, input: object) => {
    const result = await transport.send(
      ProjectsModuleDef.name,
      { uc, input },
      new UserCaller({ uuid: testUuid('nurbolat') }),
      Trace.fromRequest({ requestId: `мимо-${uc}` }),
    );
    if (!result.ok) throw new Error(result.error.code);
    return result.value;
  };
  const listed = v.parse(
    ListProjectsUcDef.output,
    await send(ListProjectsUcDef.name, { polisId: POLIS_ID }),
  );
  for (const { projectId } of listed) {
    await send(uc, { projectId, ...change });
  }
};

/** Заголовок экрана, куда возвращает правка: на кнопке карточки те же слова. */
const MORE = ' ›\nЕщё о проекте\n';

/** «Изменить» — в «Ещё о проекте», не на самой карточке. */
const change = async (who: ReturnType<BotWorld['person']>) => {
  await who.press('Ещё о проекте');
  await who.press('Изменить');
};

/** Руководитель завёл проект для пекарни и открыл «Изменить». */
const editing = async (name = 'Сайт пекарни', due = '15.07.2027') => {
  await say('/start');
  const leader = world.person('nurbolat');
  await leader.press('Дела');
  await leader.press('Завести проект');
  for (const text of [name, 'Заказы с сайта.', 'Пекарня']) {
    await say(text);
  }
  await (due === '' ? leader.press('Без срока') : say(due));
  await leader.press('✅ Отправить');
  await change(leader);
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
    expect(leader.last().text).toContain('Почему меняем срок?');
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

  it('имя — и без причины: в «Истории» о ней ни слова', async () => {
    const leader = await editing();
    await leader.press('Имя');
    await say('Сайт булочной');
    expect(leader.last().text).toContain('дописать потом не выйдет');
    await leader.press('Без причины');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Готово, изменил.');
    await leader.press('История');
    expect(leader.last().text).toContain('Имя: Сайт булочной');
    expect(leader.last().text).not.toContain('Причина');
  });

  it('порядок из «Опций» правку переживает', async () => {
    const leader = await editing();
    await leader.press('К проекту');
    await leader.press('Все дела');
    await leader.press('Опции');
    await leader.press('По сроку');
    await pressDeed(leader, 'Сайт пекарни');
    await change(leader);
    await leader.press('Имя');
    await say('Сайт булочной');
    await leader.press('Без причины');
    await leader.press('✅ Отправить');
    await leader.press('Все дела');
    await leader.press('Опции');
    expect(leader.last().text).toContain('Порядок: по сроку');
  });

  it('срок впервые — один вопрос: ни «Без срока», ни причины', async () => {
    const leader = await editing('Сайт пекарни', '');
    await leader.press('Срок');
    expect(leader.last().text).toContain('К какому дню обещаем?');
    expect(leader.last().text).toContain('Запишу сразу, и срок увидят все.');
    expect(leader.last().text).toContain('Пример: 01.06.2027');
    expect(leader.labels()).not.toContain('Без срока');
    await say('20.08.2027');
    expect(leader.last().text).toContain('Готово, изменил.');
    expect(leader.last().text).toContain('Срок: 20 августа 2027');
  });

  it('срок сняли — назвать снова: «Без срока» нет, а причина нужна', async () => {
    const leader = await editing();
    await leader.press('Срок');
    await leader.press('Очистить');
    await leader.press('Без срока');
    expect(leader.last().text).toContain('Почему меняем срок?');
    expect(leader.labels()).not.toContain('Без причины');
    await say('Клиент не торопит.');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Срок сняли');

    await leader.press('Изменить');
    await leader.press('Срок');
    expect(leader.last().text).toContain('Шаг 1/2');
    expect(leader.labels()).not.toContain('Без срока');
    await say('01.09.2027');
    expect(leader.last().text).toContain('Почему называем его снова?');
    expect(leader.labels()).not.toContain('Без причины');
    await say('Клиент назвал день.');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Готово, изменил.');
    expect(leader.last().text).toContain('Срок: 1 сентября 2027');
  });

  it('срок назвали, пока человек писал, — его не перебили, так и сказано', async () => {
    const leader = await editing('Сайт пекарни', '');
    await leader.press('Срок');
    await elsewhere(ChangeProjectUcDef.name, { due: '2027-07-01' });
    await say('20.08.2027');
    expect(leader.last().text).toContain(
      'Пока ты писал, срок поменял кто-то другой.',
    );
    expect(leader.last().text).toContain('Срок: 1 июля 2027');
    expect(leader.labels()).toContain('Изменить');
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
    expect(leader.last().text).toContain('Готово, изменил.');
    expect(leader.last().text).toContain('Сайт булочной');
  });

  it('то же самое — «так уже и записано»', async () => {
    const leader = await editing();
    await leader.press('Результат');
    expect(leader.last().text).toContain('Сейчас: Заказы с сайта.');
    await say('Заказы с сайта.');
    await say('Проверяю.');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Так уже и записано.');
    expect(leader.last().text).toContain(MORE);
  });

  it('срок снимают — его больше нет', async () => {
    const leader = await editing();
    await leader.press('Срок');
    await leader.press('Очистить');
    await leader.press('Без срока');
    await say('Клиент не торопит.');
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Готово, изменил.');
    expect(leader.last().text).toContain('Срок сняли');
  });

  it('проект закрыли посреди мастера — так и сказано', async () => {
    const leader = await editing();
    await leader.press('Срок');
    await say('20.08.2027');
    await say('Ждём камеру.');
    await elsewhere(StopProjectUcDef.name, { reason: 'Закрылись.' });
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Проект уже закрыт');
    expect(leader.last().text).toContain('Проект остановлен');
    await leader.press('Ещё о проекте');
    expect(leader.labels()).not.toContain('Изменить');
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
    expect(leader.last().text).toContain(MORE);
    expect(leader.last().text).toContain('📁 Сайт булочной ›');
  });

  it('проекта больше нет — сказано, открыты «Дела»', async () => {
    const leader = await editing();
    await leader.press('Имя');
    await say('Сайт булочной');
    await say('Так зовём.');
    service.replace([COMPANY]);
    await leader.press('✅ Отправить');
    expect(leader.last().text).toStartWith(
      'Проект теперь не у нашей компании, ничего не записано.\n\nДела u7-dev\n',
    );
  });

  it('посторонний «Изменить» не видит, а в «Истории» — что, кто и почему', async () => {
    const leader = await editing();
    await leader.press('Срок');
    await say('20.08.2027');
    await say('Ждём камеру.');
    await leader.press('✅ Отправить');

    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    await saule.press('Дела');
    await pressDeed(saule, 'Сайт пекарни');
    expect(saule.last().text).toContain('Сайт пекарни');
    await saule.press('Ещё о проекте');
    expect(saule.labels()).not.toContain('Изменить');

    await saule.press('История');
    const { text } = saule.last();
    expect(text).toContain(', Нурболат');
    expect(text).toContain('Срок: 20 августа 2027\nБыло: 15 июля 2027');
    expect(text).toContain('Причина: Ждём камеру.');
    expect(text.indexOf('Срок:')).toBeLessThan(text.indexOf('Проект заведён'));
    await saule.press('Назад');
    await saule.press('К проекту');
    expect(saule.last().text).toContain('Ведёт Нурболат');
  });
});

describe('«Изменить», проект заведён мимо бота', () => {
  let made: BotWorld;
  afterEach(() => made.cleanup());

  /** Руководит Нурлан, а проект ведёт Нурболат. */
  const opened = async (name: string) => {
    made = await botWorld(() => ({ people: [LEADER] }), {
      companies: [
        company({
          polisId: POLIS_ID,
          name: 'u7-dev',
          description: 'Делаем приложения.',
          leader: { personId: testUuid('nurlan'), name: 'Нурлан' },
          members: [
            { personId: testUuid('nurbolat'), name: 'Нурболат', voice: false },
          ],
        }),
      ],
      projects: [
        project({
          projectId: testUuid('bakery'),
          polisId: POLIS_ID,
          name,
          result: 'я'.repeat(1500),
          manager: testUuid('nurbolat'),
        }),
      ],
    });
    await sayAs(made, 'nurbolat', FROM, '/start');
    const manager = made.person('nurbolat');
    await manager.press('Дела');
    await manager.press('1');
    return manager;
  };

  it('ведёт, но не координатор: меняет свой, заводить не может', async () => {
    const manager = await opened('Сайт пекарни');
    await manager.press('Ещё о проекте');
    expect(manager.labels()).toContain('Изменить');
    await manager.press('Все дела');
    expect(manager.labels()).not.toContain('Завести проект');
    await pressDeed(manager, 'Сайт пекарни');
    await change(manager);
    await manager.press('Имя');
    await sayAs(made, 'nurbolat', FROM, 'Сайт булочной');
    await sayAs(made, 'nurbolat', FROM, 'Так зовём.');
    await manager.press('✅ Отправить');
    expect(manager.last().text).toContain('Готово, изменил.');
    expect(manager.last().text).toContain('Сайт булочной');
  });

  it('имя и результат длиннее наших пределов — срок всё равно меняется', async () => {
    const manager = await opened('я'.repeat(61));
    await change(manager);
    expect(manager.last().text).toContain('Прежнее останется в истории.');
    await manager.press('Имя');
    expect(manager.last().text).toContain('Шаг 1/2: Имя');
    await manager.press('❌ Отмена');
    await manager.press('Срок');
    await sayAs(made, 'nurbolat', FROM, '20.08.2027');
    expect(manager.last().text).toContain('Готово, изменил.');
    expect(manager.last().text).toContain('Срок: 20 августа 2027');
  });
});
