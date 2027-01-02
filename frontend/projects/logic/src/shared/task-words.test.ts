import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { NOW, TASK } from '../projects-kit.fixture';
import { taskCount, taskWords } from './task-words';

const READER = testUuid('olga');
const BARE = { ...TASK, people: [] };
const person = { personId: testUuid('daniyar'), name: 'Данияр' };
const by = (who: { personId: string; name?: string }) => ({
  person: who,
  how: 'taken',
  at: NOW,
  left: false,
});
const app = { name: 'school', kind: 'k', key: '1', refs: {}, since: NOW };
const offered = (more: { left?: boolean; declinedAt?: number }) => ({
  people: [{ person: { personId: READER }, left: false, ...more }],
});
const open = { state: 'active', vacant: false };
const closed = (state: string) => ({
  state,
  vacant: false,
  closed: { at: NOW },
});

describe('слово задачи', () => {
  it.each([
    [
      'агент — раньше приложения',
      { ...open, agent: true as const, app },
      'ведёт агент',
    ],
    ['приложение', { ...open, app, assignee: by(person) }, 'ведёт приложение'],
    [
      'исполнитель ушёл',
      { ...open, vacant: true, assignee: by(person) },
      'никто не взял',
    ],
    ['исполнителя нет', open, 'никто не взял'],
    ['предложена читателю', { ...open, ...offered({}) }, 'предложена тебе'],
    [
      'читатель отказался',
      { ...open, ...offered({ declinedAt: NOW }) },
      'никто не взял',
    ],
    ['он вышел', { ...open, ...offered({ left: true }) }, 'никто не взял'],
    [
      'предложена другому',
      { ...open, people: [{ person, left: false }] },
      'никто не взял',
    ],
    [
      'предлагали читателю, взял другой и ушёл',
      { ...open, ...offered({}), vacant: true, assignee: by(person) },
      'никто не взял',
    ],
    [
      'предложена читателю, но ведёт агент',
      { ...open, ...offered({}), agent: true as const },
      'ведёт агент',
    ],
    [
      'делает читатель',
      { ...open, assignee: by({ personId: READER, name: 'Ольга' }) },
      'делаешь ты',
    ],
    ['делает другой', { ...open, assignee: by(person) }, 'делает Данияр'],
    [
      'имени не прочитать',
      { ...open, assignee: by({ personId: person.personId }) },
      'в работе',
    ],
    ['сделана', closed('done'), 'сделана'],
    ['отменена', closed('cancelled'), 'отменена'],
    ['отказались', closed('declined'), 'отказались'],
    ['стала целью', closed('became'), 'стала целью'],
    ['срок вышел', closed('expired'), 'закрыта'],
    ['незнакомое состояние', closed('toString'), 'закрыта'],
    [
      'закрытая агентом — чем кончилась',
      { ...closed('done'), agent: true as const },
      'сделана',
    ],
  ])('%s', (_title, task, words) => {
    expect(taskWords({ ...BARE, ...task }, READER)).toBe(words);
  });

  it('читателя не узнали — имя исполнителя', () => {
    expect(
      taskWords({ ...BARE, ...open, assignee: by(person) }, undefined),
    ).toBe('делает Данияр');
  });
});

describe('счёт задач', () => {
  it('отменённая, отказанная и ставшая целью не входят', () => {
    expect(
      taskCount([
        open,
        open,
        closed('done'),
        closed('cancelled'),
        closed('declined'),
        closed('became'),
      ]),
    ).toEqual({ done: 1, total: 3 });
  });

  it('все сделаны — видно, что все', () => {
    expect(taskCount([closed('done'), closed('done'), closed('done')])).toEqual(
      { done: 3, total: 3 },
    );
  });

  it('считать нечего — счёта нет', () => {
    expect(taskCount([])).toBeUndefined();
    expect(taskCount([closed('cancelled')])).toBeUndefined();
  });
});
