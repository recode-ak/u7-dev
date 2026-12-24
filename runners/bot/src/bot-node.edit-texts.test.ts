import { afterEach, describe, expect, it } from 'bun:test';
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

  it('кнопку «Править тексты» видит только руководитель', async () => {
    world = await botWorld(() => ({ people: [LEADER] }));

    for (const key of ['saule', 'nurlan'] as const) {
      expect((await opened(key, 'О компании')).labels).not.toContain(
        'Править тексты',
      );
    }
  });
});
