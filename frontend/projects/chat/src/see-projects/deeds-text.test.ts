import { describe, expect, it } from 'bun:test';
import type { Deeds } from '@u7-dev/ui';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { deedsText } from './deeds-text';

// Чего примеры экрана не показывают: когда строки нет или она другая.

const said = (deeds: Deeds) => {
  const text = new TextBuilder();
  deedsText(text, deeds, undefined);
  return text
    .build()
    .map((part) => part.text)
    .join('')
    .trim();
};

describe('итог из дел словами', () => {
  it.each([
    ['stopped', 'Остановлена'],
    ['done', 'Сделана'],
    ['next', 'Впереди'],
  ] as const)('состояние самой цели: %s — %s', (step, words) => {
    expect(said({ state: { step } })).toBe(words);
  });

  it.each([
    ['accepted', 'Принята ещё до этого дня'],
    ['done', 'Сделана ещё до этого дня'],
    ['stopped', 'Остановлена ещё до этого дня'],
    [undefined, 'Закрыта ещё до этого дня'],
  ] as const)('сама цель закрыта раньше: %s — %s', (step, words) => {
    const state = { ...(step && { step }), earlier: true as const };
    expect(said({ state })).toBe(words);
  });

  it('закрытая раньше внутри одна — заголовок в единственном числе', () => {
    const goals = [{ name: 'Приёмная' }];
    expect(said({ groups: [{ earlier: true, goals }], moreGoals: 2 })).toBe(
      'Закрыта до этого дня, но к ней возвращались\nПриёмная\n\nИ ещё целей: 2',
    );
  });

  it('открытых задач нет — об оставшихся ни слова', () => {
    expect(
      said({ tasks: { done: [{ text: 'Убрать стенд', by: 'agent' }] } }),
    ).toBe('Сделано за день\nУбрать стенд (агент)');
  });

  it('видны не все открытые — «ведёт агент» у каждой, а не у всех разом', () => {
    const open = [{ text: 'Работа в паре', by: 'agent' as const }];
    expect(said({ tasks: { open, left: 5 } })).toBe(
      'Осталось задач: 5\nРабота в паре — ведёт агент\nИ ещё: 4',
    );
  });

  it('темы под открытыми задачами — с заголовком, одни — без него', () => {
    const topics = [
      { topic: 'Вид', text: 'Договорились.' },
      { topic: 'Слова', text: 'Поправили.' },
    ];
    const lines = ['Вид', 'Договорились.', 'Слова', 'Поправили.'];
    const open = [{ text: 'Экран дня', by: 'nobody' as const }];
    expect(said({ topics })).toBe(lines.join('\n'));
    expect(said({ tasks: { open, left: 1 }, topics })).toBe(
      [
        'Осталось задач: 1',
        'Экран дня — никто не взял',
        '',
        'Что записали',
        ...lines,
      ].join('\n'),
    );
  });

  it('цель из «Текущих» компании, внутри которой есть другие: счёт — её самой', () => {
    const goal = {
      name: 'Договор',
      step: 'started' as const,
      apart: true as const,
      due: '10 января',
    };
    const line = (done: number) =>
      said({
        current: {
          goals: [{ ...goal, tasks: { done, total: 9, today: 2 } }],
        },
      });
    expect(line(3)).toBe(
      'Текущие\nВ работе: Договор (задачи прямо здесь: сделано за день 2, осталось 6; срок 10 января)',
    );
    expect(line(9)).toBe(
      'Текущие\nВ работе: Договор (задачи прямо здесь: сделано за день 2; срок 10 января)',
    );
  });

  it('цель из «Текущих» без вложенных: счёт — всех её задач', () => {
    const goal = {
      name: 'Договор',
      due: '10 января',
      tasks: { done: 3, total: 9, today: 2 },
    };
    expect(said({ current: { goals: [goal] } })).toBe(
      'Текущие\nДоговор (сделано задач 3 из 9, за день 2, срок 10 января)',
    );
  });

  it('в «Текущих» всё сделано — без «осталось: 0»', () => {
    expect(said({ current: { tasks: { done: 2, left: 0 } } })).toBe(
      'Текущие\nЗадачи без цели: сделано за день 2',
    );
  });

  it('в «Текущих» сделано за день, а осталось — всего', () => {
    expect(said({ current: { tasks: { done: 2, left: 3 } } })).toBe(
      'Текущие\nЗадачи без цели: сделано за день 2, осталось 3',
    );
  });

  it('задачи самой цели с вложенными не читаются как все задачи проекта', () => {
    const done = [{ text: 'Убрать стенд', by: 'agent' as const }];
    const open = [{ text: 'Собрать отзывы', by: 'nobody' as const }];
    expect(said({ tasks: { apart: true, done, open, left: 1 } })).toBe(
      [
        'Задачи прямо здесь, сделано за день',
        'Убрать стенд (агент)',
        '',
        'Задач прямо здесь осталось: 1',
        'Собрать отзывы — никто не взял',
      ].join('\n'),
    );
  });
});
