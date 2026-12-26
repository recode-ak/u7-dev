import { afterEach, describe, expect, it } from 'bun:test';
import { join } from 'node:path';
import {
  type BotWorld,
  botWorld,
  LEADER,
  leaderWrites,
  sayAs,
} from './bot-world.fixture';

// Путь правки: руководитель пишет в беседе — люди видят. Кто может править —
// company-texts.test.ts, тексты экранов — reception-chat.views.test.ts.

let world: BotWorld;
afterEach(() => world.cleanup());

const opened = async (key: 'saule' | 'nurlan', page: string) => {
  await sayAs(world, key, { first_name: 'Гость' });
  const person = world.person(key);
  await person.press('Приёмная');
  const labels = person.labels();
  await person.press(page);
  return { text: person.last().text, labels };
};

describe('правка текстов руководителем', () => {
  it('новый текст страницы видят люди; «Вернуть прежний» — снова начальный', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    const leader = await leaderWrites(world, {
      'Работать у нас': 'Приходи, **научим**.',
    });
    expect(leader.last().text).toContain('Готово, люди уже видят новый текст.');

    const seen = await opened('saule', 'Работать у нас');
    expect(seen.text).toBe('Работать у нас\n\nПриходи, научим.');

    await leader.press('Вернуть прежний');
    expect(leader.last().text).toContain('Готово, вернул как было.');
    expect((await opened('saule', 'Работать у нас')).text).toContain(
      'Заказы у нас настоящие',
    );
  });

  it('оформление Telegram видят люди; для правки прежний текст приходит со знаками', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    const from = { first_name: 'Нурболат', username: '0_nurbolat' };
    await leaderWrites(world, {});
    const leader = world.person('nurbolat');
    await sayAs(world, 'nurbolat', from);
    await leader.press('Приёмная');
    await leader.press('Править тексты');
    await leader.press('Работать у нас');
    await leader.press('Изменить');
    expect(leader.labels()).toContain('Как оформить');

    await sayAs(world, 'nurbolat', from, 'Научим всему, пиши', [
      { type: 'bold', offset: 0, length: 6 },
      { type: 'italic', offset: 7, length: 5 },
      { type: 'text_link', offset: 14, length: 4, url: 'https://example.com' },
    ]);
    expect(leader.last().text).toContain('Готово, люди уже видят новый текст.');

    expect((await opened('saule', 'Работать у нас')).text).toBe(
      'Работать у нас\n\nНаучим всему, пиши',
    );
    expect(
      world
        .person('saule')
        .last()
        .entities?.map(({ type }) => type),
    ).toEqual(['bold', 'bold', 'italic', 'text_link']);

    await leader.press('Изменить');
    const before = leader.lines().at(-2)?.text;
    expect(before).toBe('**Научим** *всему*, [пиши](https://example.com)');
    expect(leader.last().text).toContain('Скопируй его, поправь слова');
  });

  it.each(['Обсудить заказ', 'Обсудить работу', 'Руководитель'])(
    '%s: поправил слово в начальном тексте — сказано, что контактов нет; дописал ник — молчит',
    async (part) => {
      world = await botWorld(() => ({ people: [LEADER] }));
      const from = { first_name: 'Нурболат', username: '0_nurbolat' };
      const leader = world.person('nurbolat');
      await sayAs(world, 'nurbolat', from);
      await leader.press('Приёмная');
      await leader.press('Править тексты');
      await leader.press(part);
      expect(leader.last().text).not.toContain('нет ни ника');
      await leader.press('Изменить');
      const before = leader.lines().at(-2)?.text ?? '';

      await sayAs(world, 'nurbolat', from, before);
      expect(leader.last().text).toContain('Ничего не изменилось');

      const mended = before
        .replace('в личку', 'лично')
        .replace('рад', 'счастлив');
      await sayAs(world, 'nurbolat', from, mended);
      expect(leader.last().text).toContain('нет ни ника, ни телефона');

      await leader.press('Изменить');
      await sayAs(
        world,
        'nurbolat',
        from,
        `${mended} @0_nurbolat, @nurbolat_u7`,
      );
      expect(leader.last().text).toContain('Готово');
      expect(leader.last().text).not.toContain('нет ни ника');
    },
  );

  it('номер и слова руководителя в журнал операций не попадают', async () => {
    let dataDir = '';
    world = await botWorld((dir) => {
      dataDir = dir.path;
      return { people: [LEADER] };
    });
    await leaderWrites(world, {
      'Обсудить работу': 'Телефон: +70000000000',
      Руководитель: 'Я Нурболат, пиши мне.',
    });

    const logs = [...new Bun.Glob('oplog/*').scanSync(dataDir)];
    const written = await Promise.all(
      logs.map((name) => Bun.file(join(dataDir, name)).text()),
    );
    const log = written.join('');
    expect(log).toContain('editText');
    expect(log).not.toContain('70000000000');
    expect(log).not.toContain('пиши мне');
  });

  it('длинное приглашение видно целиком', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    await leaderWrites(world, {
      Руководитель: `${'приду '.repeat(490)}конец`,
    });
    await opened('saule', 'Руководитель');

    const shown = world
      .person('saule')
      .lines()
      .map(({ text }) => text)
      .join('\n');
    expect(shown).toContain('конец');
  });

  it('кнопку «Править тексты» видит только руководитель', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));

    for (const key of ['saule', 'nurlan'] as const) {
      expect((await opened(key, 'О компании')).labels).not.toContain(
        'Править тексты',
      );
    }
  });
});
