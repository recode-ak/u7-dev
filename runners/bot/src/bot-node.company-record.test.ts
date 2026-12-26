import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  leaderWrites,
  sayAs,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// Описание компании и слова о Голосе: пишет руководитель в беседе, хранит
// open-polis за настоящим HTTP. Права — company-record.test.ts.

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

const DESCRIPTION = 'Описание компании';
const VOICE = 'Слова о Голосе';
const FROM = { first_name: 'Нурболат', username: '0_nurbolat' };
const say = (text: string) => sayAs(world, 'nurbolat', FROM, text);

/** Руководитель открыл запись; `Изменить` ещё не нажал. */
const opened = async (label: string) => {
  await say('/start');
  const leader = world.person('nurbolat');
  await leader.press('Приёмная');
  await leader.press('Править тексты');
  await leader.press(label);
  return leader;
};

describe('описание компании и слова о Голосе', () => {
  it('новое описание люди видят на «Старте» и в «О компании»', async () => {
    const before = await opened(DESCRIPTION);
    expect(before.last().text).toContain('Живём как полис.');
    expect(before.labels()).toEqual(['Изменить', 'Назад']);

    const leader = await leaderWrites(world, {
      [DESCRIPTION]: 'Пишем программы для пекарен.',
    });
    expect(leader.last().text).toContain('Готово, люди уже видят новый текст.');
    expect(leader.last().text).toContain('Пишем программы для пекарен.');

    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    expect(saule.last().text).toContain('Пишем программы для пекарен.');
    await saule.press('Приёмная');
    await saule.press('О компании');
    expect(saule.last().text).toContain('Пишем программы для пекарен.');
    expect(saule.last().text).not.toContain('Живём как полис.');
  });

  it('слов о Голосе не было — написал, и они в «О компании»', async () => {
    const before = await opened(VOICE);
    expect(before.last().text).toContain('Пока пусто.');

    await leaderWrites(world, { [VOICE]: 'Сделай дело — получишь Голос.' });

    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    await saule.press('Приёмная');
    await saule.press('О компании');
    expect(saule.last().text).toContain('Сделай дело — получишь Голос.');
  });

  it('до ввода сказано про предел и историю; длиннее — отказ с тем же пределом', async () => {
    const leader = await opened(DESCRIPTION);
    await leader.press('Изменить');
    const { text } = leader.last();
    expect(text).toContain('до 3000 знаков');
    expect(text).toContain('люди увидят только последнюю');
    expect(text).toContain('навсегда останется в истории компании');

    await say('я'.repeat(4050));
    expect(leader.last().text).toContain(
      'Слишком длинно: можно до 3000 знаков',
    );
    expect(leader.last().text).not.toContain('4000');
  });

  it.each([
    [DESCRIPTION, 'describePolis'],
    [VOICE, 'setVoicePath'],
  ])(
    '%s: то же самое — «так уже и записано»; ответ потерян — «не знаю»',
    async (label, uc) => {
      await leaderWrites(world, { [label]: 'Одно и то же.' });
      const leader = await leaderWrites(world, { [label]: 'Одно и то же.' });
      expect(leader.last().text).toContain('Так уже и записано.');
      expect(leader.last().text).not.toContain('Готово');
      expect(leader.labels()).toEqual(['Изменить', 'Назад']);

      service.faults.set(uc, 'lost');
      await leaderWrites(world, { [label]: 'Другое.' });
      expect(leader.last().text).toContain(
        'Не знаю, записалось ли. Если ниже нет нового текста',
      );
      expect(leader.last().text).not.toContain('Готово');
      expect(leader.labels()).toEqual(['Изменить', 'Назад']);
    },
  );

  it('open-polis замолчал до записи — не записано, новое цело, отправить можно ещё раз', async () => {
    const leader = await opened(DESCRIPTION);
    await leader.press('Изменить');
    service.state = 'silent';
    await say('Новое описание.');
    expect(leader.last().text).toContain('ничего не записано');

    service.state = 'alive';
    await leader.press('✅ Отправить');
    expect(leader.last().text).toContain('Готово, люди уже видят новый текст.');
  });

  it('open-polis молчит — вместо текста так и сказано, менять нельзя', async () => {
    await opened(DESCRIPTION);
    const leader = world.person('nurbolat');
    await leader.press('Назад');
    service.state = 'silent';
    await leader.press(DESCRIPTION);
    expect(leader.last().text).toContain('сейчас не открывается');
    expect(leader.last().text).not.toContain('Пока пусто');
    expect(leader.labels()).toEqual(['Назад']);
  });

  it('длинный текст виден целиком, кнопки — под ним', async () => {
    const leader = await leaderWrites(world, {
      [DESCRIPTION]: `${'дело '.repeat(590)}конец`,
    });
    const shown = leader.lines().map(({ text }) => text);
    expect(shown.join('\n')).toContain('конец');
    expect(leader.labels()).toEqual(['Изменить', 'Назад']);
  });
});
