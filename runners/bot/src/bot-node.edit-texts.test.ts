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
      'Работать у нас': 'Приходи, *научим*.',
    });
    expect(leader.last().text).toContain('Готово, люди уже видят новый текст.');

    const seen = await opened('saule', 'Работать у нас');
    expect(seen.text).toBe('Работать у нас\n\nПриходи, научим.');

    await leader.press('Вернуть прежний');
    expect(leader.last().text).toContain('Готово, вернул как было.');
    expect((await opened('saule', 'Работать у нас')).text).toContain(
      'У нас работа, а не благотворительность',
    );
  });

  it('номер и слова руководителя в журнал операций не попадают', async () => {
    let dataDir = '';
    world = await botWorld((dir) => {
      dataDir = dir.path;
      return { people: [LEADER] };
    });
    await leaderWrites(world, {
      Телефон: '+70000000000',
      Приглашение: 'Я Нурболат, пиши мне.',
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

  it('длинные приглашение и срок ответа видны целиком', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));
    const long = (word: string) => `${`${word} `.repeat(400)}конец-${word}`;
    await leaderWrites(world, {
      Приглашение: long('приду'),
      'Срок ответа': long('скоро'),
    });
    await opened('saule', 'Руководитель');

    const shown = world
      .person('saule')
      .lines()
      .map(({ text }) => text)
      .join('\n');
    expect(shown).toContain('конец-приду');
    expect(shown).toContain('конец-скоро');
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
