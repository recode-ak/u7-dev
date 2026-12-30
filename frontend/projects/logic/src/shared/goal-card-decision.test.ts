import { beforeEach, describe, expect, it } from 'bun:test';
import {
  AcceptGoalUcDef,
  GetProjectRightsUcDef,
  ReturnGoalUcDef,
} from '@u7-dev/domain/company/contract';
import {
  ListNestedGoalsUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import {
  GoalCardScreenDef,
  GoalListScreenDef,
  GoalOptionsScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  GOAL,
  MANAGER,
  NOW,
  PROJECT_ID,
  projectsKit,
} from '../projects-kit.fixture';
import type { NestedGoal } from './goal.types';

type Kit = ReturnType<typeof projectsKit>['kit'];
type Address = Parameters<Kit['runtime']['open']>[0];

const id = (number: number) => testUuid(`goal-${number}`);
const goal = (
  number: number,
  step: NestedGoal['step'],
  more: Partial<NestedGoal> = {},
): NestedGoal => {
  const { due: _, ...bare } = GOAL;
  return {
    ...bare,
    projectId: id(number),
    name: `Цель ${number}`,
    state: step === 'accepted' || step === 'done' ? 'completed' : 'open',
    step,
    ...more,
  };
};
const GOALS = [
  goal(1, 'accepted'),
  goal(2, 'started', { due: '2027-01-03' }),
  goal(3, 'submitted'),
  goal(4, 'submitted'),
];
const at = (params: object = {}) =>
  GoalCardScreenDef.at({ goalId: PROJECT_ID, ...params });

let kit: Kit;
const plan = (goals: NestedGoal[]) =>
  kit.ucs.answer(ListNestedGoalsUcDef, ok(goals));
const open = (address: Address) =>
  kit.runtime.open(address, RuntimeKit.options({}));
const data = async (address: Address) => (await open(address)).view().data;
const act = async (address: Address, action: string, input: object = {}) => {
  const screen = await open(address);
  return screen.act({
    action,
    input,
    revision: screen.view().revision,
    confirmed: true,
    trace: Trace.fromRequest({ requestId: 'r-1' }),
  });
};
const available = async (address: Address) =>
  (await open(address)).view().actions.map(({ name }) => name);

beforeEach(() => {
  ({ kit } = projectsKit());
  kit.ucs.answer(
    GetProjectRightsUcDef,
    ok({ canStart: true, canEdit: true, canAccept: true }),
  );
  kit.ucs.answer(AcceptGoalUcDef, ok({}));
  kit.ucs.answer(ReturnGoalUcDef, ok({}));
  plan(GOALS);
});

describe('карточка цели', () => {
  it('первой — та, что ждёт приёмки; закрытые не листаются', async () => {
    expect(await data(at())).toMatchObject({
      goal: { projectId: id(3), number: 3 },
      next: id(4),
      waiting: id(4),
      total: 4,
    });
    const second = await data(at({ projectId: id(2) }));
    expect(second).toMatchObject({ previous: id(4) });
    expect(second).not.toHaveProperty('next');
  });

  it('закрытые включили — листаются и они', async () => {
    expect(await data(at({ projectId: id(2), closed: true }))).toMatchObject({
      previous: id(4),
      next: id(1),
    });
  });

  it('порядок выбрали — листаем в нём', async () => {
    expect(await data(at({ order: 'plan' }))).toMatchObject({
      goal: { projectId: id(2) },
      next: id(3),
    });
  });

  it('закрытую открыли из списка — видна, листают от неё к первой', async () => {
    const seen = await data(at({ projectId: id(1) }));
    expect(seen).toMatchObject({ goal: { projectId: id(1) }, next: id(3) });
    expect(seen).not.toHaveProperty('previous');
  });

  it('цели из адреса здесь нет — первая', async () => {
    expect(await data(at({ projectId: id(9) }))).toMatchObject({
      goal: { projectId: id(3) },
    });
  });

  it('открытых не осталось — листаем закрытые, недоделанные первыми', async () => {
    plan([goal(1, 'accepted'), goal(2, 'submitted', { state: 'stopped' })]);
    const seen = await data(at());
    expect(seen).toMatchObject({
      goal: { projectId: id(2), state: 'stopped', step: 'submitted' },
      next: id(1),
    });
    expect(seen).not.toHaveProperty('waiting');
  });

  it('целей нет — ноль; не прочитать — и числа нет', async () => {
    plan([]);
    expect(await data(at())).toEqual({
      canAccept: false,
      ordered: false,
      total: 0,
    });
    kit.ucs.answer(
      ListNestedGoalsUcDef,
      err(
        ErrorDef.serialize(
          CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
        ),
      ),
    );
    expect(await data(at())).toEqual({ canAccept: false, ordered: false });
    expect(await available(at())).toEqual([]);
  });

  const words = (text: string) => ({ text, at: NOW });
  const who = { by: { personId: MANAGER }, at: NOW };
  const submission = {
    ...who,
    ready: words('Платят'),
    where: words('На сайте'),
  };
  const returned = { ...who, times: 1, words: words('Нет чека') };

  it('сдача, возврат и приёмка — словами', async () => {
    plan([
      goal(1, 'accepted', {
        returned,
        submission,
        acceptance: {
          ...who,
          words: words('Оплатил'),
          basis: 'customer',
          customer: 'Пекарня',
        },
      }),
    ]);
    expect(await data(at())).toMatchObject({
      goal: {
        ready: 'Платят',
        where: 'На сайте',
        remark: 'Нет чека',
        words: 'Оплатил',
        acceptedFor: 'Пекарня',
      },
    });
  });

  it('закрыло приложение — чем кончилось, а не слова приёмки', async () => {
    plan([
      goal(1, 'done', {
        closed: { app: 'open-school', at: NOW, words: words('Влили.') },
      }),
    ]);
    const { goal: shown } = (await data(at())) as { goal: object };
    expect(shown).toMatchObject({ outcome: 'Влили.' });
    expect(shown).not.toHaveProperty('words');
  });

  it('сдал агент — чьё поручение; имени нет — отметка остаётся', async () => {
    const byAgent = { ...submission, agent: true } as const;
    const by = { personId: MANAGER, name: 'Нурлан' };
    plan([goal(1, 'submitted', { submission: { ...byAgent, by } })]);
    expect(await data(at())).toMatchObject({ goal: { agentFor: 'Нурлан' } });
    plan([goal(1, 'submitted', { submission: byAgent })]);
    expect(await data(at())).toMatchObject({ goal: { agentForUnknown: true } });
  });

  it.each([
    ['приняли', goal(1, 'accepted')],
    ['остановили', goal(1, 'submitted', { state: 'stopped' })],
  ])('сдал агент, цель %s — отметка остаётся', async (_what, decided) => {
    const by = { personId: MANAGER, name: 'Нурлан' };
    plan([{ ...decided, submission: { ...submission, agent: true, by } }]);
    expect(await data(at())).toMatchObject({ goal: { agentFor: 'Нурлан' } });
  });

  it('сдал человек — об агенте ни слова', async () => {
    const by = { personId: MANAGER, name: 'Нурлан' };
    plan([goal(1, 'submitted', { submission: { ...submission, by } })]);
    const { goal: shown } = (await data(at())) as { goal: object };
    expect(shown).not.toHaveProperty('agentFor');
    expect(shown).not.toHaveProperty('agentForUnknown');
  });

  it('вернули — прежней сдачи на карточке нет', async () => {
    const byAgent = { ...submission, agent: true } as const;
    plan([goal(1, 'started', { returned, submission: byAgent })]);
    const { goal: shown } = (await data(at())) as { goal: object };
    expect(shown).toMatchObject({ remark: 'Нет чека' });
    expect(shown).not.toHaveProperty('ready');
    expect(shown).not.toHaveProperty('where');
    expect(shown).not.toHaveProperty('agentForUnknown');
  });

  it('остановили — почему; проверку не назвали — её нет', async () => {
    const { check: _, ...bare } = goal(1, 'next', {
      state: 'stopped',
      closed: { ...who, reason: words('Передумали') },
    });
    plan([bare]);
    const { goal: shown } = (await data(at())) as { goal: object };
    expect(shown).toMatchObject({ reason: 'Передумали' });
    expect(shown).not.toHaveProperty('check');
  });
});

describe('цель внутри цели', () => {
  const count = {
    accepted: 0,
    done: 0,
    submitted: 1,
    started: 0,
    total: 1,
    stopped: 0,
  };
  const DEEP = goal(5, 'submitted', {
    goalId: id(2),
    within: [
      { projectId: PROJECT_ID, name: 'Сайт пекарни' },
      { projectId: id(2), name: 'Цель 2' },
    ],
  });

  it('внутри есть свои — войти; порядок цел', async () => {
    plan([goal(2, 'started', { goals: count })]);
    expect(await available(at())).toContain('inside');
    expect(await available(at())).not.toContain('outer');
    expect(await act(at({ order: 'due' }), 'inside')).toMatchObject({
      address: { params: { goalId: id(2), order: 'due' } },
    });
  });

  it('с глубины — к внешней, а не к первой рядом с ней', async () => {
    plan([DEEP]);
    const deep = at({ goalId: id(2), order: 'due' });
    expect(await data(deep)).toMatchObject({ outer: { name: 'Цель 2' } });
    expect(await available(deep)).not.toContain('inside');
    expect(await act(deep, 'outer')).toMatchObject({
      address: {
        params: { goalId: PROJECT_ID, projectId: id(2), order: 'due' },
      },
    });
  });

  it('история — этой цели', async () => {
    expect(await act(at(), 'history')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/projectHistory',
        params: { projectId: id(3) },
      },
    });
  });
});

describe('решение', () => {
  it('есть заказчик — спрашиваем, кто проверил; нет или назван принимающий — нет', async () => {
    expect(await available(at())).toContain('acceptOrdered');
    expect(await available(at())).not.toContain('accept');
    const { customer: _, ...own } = goal(3, 'submitted');
    const named = goal(3, 'submitted', {
      acceptor: { personId: MANAGER, projectId: PROJECT_ID },
    });
    for (const one of [own, named]) {
      plan([one]);
      expect(await available(at())).toContain('accept');
      expect(await available(at())).not.toContain('acceptOrdered');
    }
  });

  it('не сдана, остановлена или решает другой — решать нечего', async () => {
    const none = async (address: Address) => {
      const names = await available(address);
      for (const name of ['accept', 'acceptOrdered', 'giveBack']) {
        expect(names).not.toContain(name);
      }
    };
    await none(at({ projectId: id(2) }));
    plan([goal(3, 'submitted', { state: 'stopped' })]);
    await none(at());
    plan(GOALS);
    kit.ucs.answer(GetProjectRightsUcDef, ok({ canAccept: false }));
    await none(at());
  });

  it('право спрашиваем об этой цели, а не о проекте', async () => {
    await open(at());
    expect(kit.ucs.calls).toContainEqual(
      expect.objectContaining({
        uc: 'getProjectRights',
        input: expect.objectContaining({ projectId: id(3) }),
      }),
    );
  });

  it('приняли — открывается следующая, что ждёт; настройки целы', async () => {
    expect(
      await act(at({ order: 'plan', projectId: id(3) }), 'acceptOrdered', {
        words: 'Работает',
        basis: 'own',
      }),
    ).toMatchObject({
      kind: 'moved',
      address: { params: { projectId: id(4), order: 'plan' } },
      note: 'Готово, цель «Цель 3» принята.',
    });
  });

  it('следующая ждущая — в выбранном порядке', async () => {
    plan([
      goal(1, 'submitted', { due: '2027-05-01' }),
      goal(2, 'submitted', { due: '2027-02-01' }),
      goal(3, 'submitted', { due: '2027-03-01' }),
    ]);
    expect(await data(at({ order: 'due' }))).toMatchObject({
      goal: { projectId: id(2) },
      waiting: id(3),
    });
  });

  it('вернули, а больше никто не ждёт — остаёмся на ней', async () => {
    plan([goal(1, 'accepted'), goal(3, 'submitted')]);
    expect(await act(at(), 'giveBack', { words: 'Нет чека' })).toMatchObject({
      address: { params: { projectId: id(3) } },
      note: 'Готово, цель «Цель 3» снова в работе.',
    });
  });

  it.each([
    [ProjectErrors.CLOSED.make({ state: 'stopped' }), 'Цель уже закрыта'],
    [
      ProjectErrors.GOAL_WRONG_STATE.make({ step: 'started' }),
      'Цель уже не ждёт приёмки.',
    ],
    [ProjectErrors.NOT_NESTED.make(), 'Цель уже не ждёт приёмки.'],
    [
      ProjectErrors.INSIDE_OPEN.make({ projects: [], polises: [] }),
      'Внутри цели ещё не всё закончено',
    ],
    [ProjectErrors.CUSTOMER_ABSENT.make(), 'Заказчика у проекта больше нет.'],
    [
      CoreErrors.ACCESS_DENIED.make({ rule: 'x', denyMessage: 'x' }),
      'О цели решает теперь другой',
    ],
    [
      CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'projects' }),
      'Не знаю, записалось ли.',
    ],
  ])('отказ %#: та же цель и заметка', async (error, note) => {
    kit.ucs.answer(AcceptGoalUcDef, err(ErrorDef.serialize(error)));
    expect(
      await act(at(), 'acceptOrdered', { words: 'Да', basis: 'customer' }),
    ).toMatchObject({
      address: { params: { projectId: id(3) } },
      note: expect.stringContaining(note),
    });
  });
});

describe('«Все цели» и «Опции»', () => {
  const list = (more: object = {}) =>
    GoalListScreenDef.at({ goalId: PROJECT_ID, ...more });

  it('список — все и в том же порядке, строка говорит состояние', async () => {
    plan([...GOALS, goal(5, 'done'), goal(6, 'started', { state: 'stopped' })]);
    expect(await data(list())).toEqual({
      within: 'Сайт пекарни',
      goals: [
        { projectId: id(3), line: '3. Цель 3 — ждёт приёмки' },
        { projectId: id(4), line: '4. Цель 4 — ждёт приёмки' },
        { projectId: id(2), line: '2. Цель 2 — в работе' },
        { projectId: id(6), line: '6. Цель 6 — не закончена' },
        { projectId: id(1), line: '1. Цель 1 — принята' },
        { projectId: id(5), line: '5. Цель 5 — сделана' },
      ],
    });
  });

  it('длинное имя — короче имя, состояние видно', async () => {
    plan([goal(1, 'submitted', { name: 'Имя '.repeat(100).trim() })]);
    const seen = await data(list());
    expect(seen).toMatchObject({
      goals: [{ line: expect.stringMatching(/^1\. Имя .*… — ждёт приёмки$/) }],
    });
    expect(JSON.stringify(seen).length).toBeLessThan(200);
  });

  it('из списка — на карточку, порядок цел', async () => {
    expect(
      await act(list({ order: 'due' }), 'open', { projectId: id(1) }),
    ).toMatchObject({
      address: { params: { projectId: id(1), order: 'due' } },
    });
  });

  it('порядок сменили — с первой; показ закрытых — на той же цели', async () => {
    const options = GoalOptionsScreenDef.at({
      goalId: PROJECT_ID,
      projectId: id(2),
    });
    expect(await act(options, 'plan')).toMatchObject({
      address: { params: { goalId: PROJECT_ID, order: 'plan' } },
    });
    expect(await act(options, 'showClosed')).toMatchObject({
      address: { params: { projectId: id(2), closed: true } },
    });
  });
});
