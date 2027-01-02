import { beforeEach, describe, expect, it } from 'bun:test';
import {
  AcceptGoalUcDef,
  GetProjectRightsUcDef,
  ReturnGoalUcDef,
} from '@u7-dev/domain/company/contract';
import {
  ListNestedGoalsUcDef,
  ListTasksUcDef,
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
import * as v from 'valibot';
import {
  GOAL,
  MANAGER,
  NOW,
  nestedGoals,
  PROJECT_ID,
  projectsKit,
  TASK,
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
  kit.ucs.answer(ListNestedGoalsUcDef, nestedGoals(goals));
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
  it('цели в адресе нет — та, что ждёт приёмки; другая ждущая известна', async () => {
    expect(await data(at())).toMatchObject({
      goal: { projectId: id(3) },
      waiting: id(4),
      total: 4,
    });
  });

  it('порядок из старого адреса — первая в нём', async () => {
    expect(await data(at({ order: 'plan' }))).toMatchObject({
      goal: { projectId: id(2) },
    });
    expect(await data(at({ order: 'plan', closed: true }))).toMatchObject({
      goal: { projectId: id(1) },
    });
  });

  it('закрытую открыли из списка — видна', async () => {
    expect(await data(at({ projectId: id(1) }))).toMatchObject({
      goal: { projectId: id(1) },
    });
  });

  it('цели из адреса здесь нет — первая', async () => {
    expect(await data(at({ projectId: id(9) }))).toMatchObject({
      goal: { projectId: id(3) },
    });
  });

  it('открытых не осталось — закрытая, недоделанные первыми', async () => {
    plan([goal(1, 'accepted'), goal(2, 'submitted', { state: 'stopped' })]);
    const seen = await data(at());
    expect(seen).toMatchObject({
      goal: { projectId: id(2), state: 'stopped', step: 'submitted' },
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
    expect(await available(at())).toEqual(['open', 'all']);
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

describe('куда с карточки', () => {
  it('вверх к внешней цели — порядок цел', async () => {
    const deep = goal(5, 'submitted', {
      goalId: id(2),
      within: [
        { projectId: PROJECT_ID, name: 'Сайт пекарни' },
        { projectId: id(2), name: 'Цель 2' },
      ],
    });
    plan([deep]);
    expect(
      await act(at({ goalId: id(2), order: 'due' }), 'toGoal'),
    ).toMatchObject({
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

  it.each([
    ['acceptOrdered', { words: 'Работает', basis: 'own' }, 'принята'],
    ['giveBack', { words: 'Нет чека' }, 'снова в работе'],
  ])(
    '%s на цели с деревом — следующая, что ждёт',
    async (name, input, said) => {
      plan([
        ...GOALS,
        goal(5, 'started', { goalId: id(3) }),
        goal(6, 'submitted', { goalId: id(3) }),
      ]);
      kit.ucs.answer(
        ListTasksUcDef,
        ok([{ ...TASK, goal: { projectId: id(5), name: 'Цель 5' } }]),
      );
      const from = at({ projectId: id(3), page: 2 });
      expect(await data(from)).toMatchObject({
        deeds: [{ number: '1' }, { number: '2' }, { number: '2.1' }],
      });
      // Ждущая внутри неё — не соседка: следующая стоит рядом с решённой.
      const moved = await act(from, name, input);
      expect(moved).toHaveProperty('address.params', {
        goalId: PROJECT_ID,
        projectId: id(4),
      });
      expect(moved).toMatchObject({ note: expect.stringContaining(said) });
    },
  );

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

  it.each([
    [
      'цель закрыли — на ней же',
      ProjectErrors.CLOSED.make({ state: 'stopped' }),
      {
        screen: 'u7DevUi/projects/goalCard',
        params: {
          goalId: PROJECT_ID,
          projectId: id(3),
          order: 'priority',
          projectsOrder: 'due',
          projectsClosed: true,
        },
      },
    ],
    [
      'проекта у нас нет — на «Делах»',
      ProjectErrors.NOT_FOUND.make({ projectId: PROJECT_ID }),
      {
        screen: 'u7DevUi/projects/projectList',
        params: { order: 'due', closed: true },
      },
    ],
  ])('отказ, %s, порядок цел', async (_what, error, address) => {
    kit.ucs.answer(AcceptGoalUcDef, err(ErrorDef.serialize(error)));
    const from = at({
      order: 'priority',
      projectsOrder: 'due',
      projectsClosed: true,
    });
    const moved = await act(from, 'acceptOrdered', {
      words: 'Да',
      basis: 'customer',
    });
    expect(moved).toHaveProperty('address', address);
  });
});

describe('«Все цели» и «Опции»', () => {
  const list = (more: object = {}) =>
    GoalListScreenDef.at({ goalId: PROJECT_ID, ...more });

  it('список — все и в том же порядке, строка говорит состояние', async () => {
    plan([...GOALS, goal(5, 'done'), goal(6, 'started', { state: 'stopped' })]);
    expect(await data(list())).toEqual({
      within: 'Сайт пекарни',
      above: { projectId: PROJECT_ID },
      goals: [
        { projectId: id(3), line: '3. Цель 3 — ждёт приёмки' },
        { projectId: id(4), line: '4. Цель 4 — ждёт приёмки' },
        { projectId: id(2), line: '2. Цель 2 — в работе' },
        { projectId: id(6), line: '6. Цель 6 — остановлена' },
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

  it('закрытые скрыли — их нет, но сколько их, известно; номера по плану', async () => {
    expect(await data(list({ closed: false }))).toMatchObject({
      goals: [
        { line: '3. Цель 3 — ждёт приёмки' },
        { line: '4. Цель 4 — ждёт приёмки' },
        { line: '2. Цель 2 — в работе' },
      ],
      hidden: 1,
    });
    expect(await data(list())).not.toHaveProperty('hidden');
  });

  it('«Опции» — со списка, где есть что настраивать', async () => {
    expect(await act(list({ order: 'due' }), 'options')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/goalOptions',
        params: { goalId: PROJECT_ID, order: 'due' },
      },
    });
    plan([goal(1, 'accepted')]);
    expect(await available(list({ closed: false }))).toContain('options');
    plan([]);
    expect(await available(list())).not.toContain('options');
  });

  it('выбрали — на тот же список, второй выбор цел', async () => {
    const options = (more: object) =>
      GoalOptionsScreenDef.at({ goalId: PROJECT_ID, ...more });
    expect(await act(options({ closed: false }), 'plan')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/goalList',
        params: { goalId: PROJECT_ID, order: 'plan', closed: false },
      },
    });
    expect(await act(options({ order: 'due' }), 'hideClosed')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/goalList',
        params: { goalId: PROJECT_ID, order: 'due', closed: false },
      },
    });
  });

  it('«Опции» из прежнего сообщения, с целью в адресе, открываются', async () => {
    const restored = await kit.runtime.restore(
      {
        address: {
          screen: 'u7DevUi/projects/goalOptions',
          params: { goalId: PROJECT_ID, projectId: id(3), order: 'due' },
        },
        revision: 0,
      },
      RuntimeKit.options({}),
    );
    if (!restored.ok) throw new Error(JSON.stringify(restored.error));
    const screen = restored.value;
    const moved = await screen.act({
      action: 'plan',
      input: {},
      revision: screen.view().revision,
      confirmed: true,
      trace: Trace.fromRequest({ requestId: 'r-1' }),
    });
    expect(moved).toMatchObject({
      address: { params: { goalId: PROJECT_ID, order: 'plan' } },
    });
    expect(moved).not.toHaveProperty('address.params.projectId');
  });

  describe('девять целей', () => {
    beforeEach(() =>
      plan(Array.from({ length: 9 }, (_, no) => goal(no + 1, 'started'))),
    );

    it('восемь и ещё одна; дальше и к началу', async () => {
      const first = v.parse(GoalListScreenDef.data, await data(list()));
      expect(first.goals).toHaveLength(8);
      expect(first).toMatchObject({ more: true });
      expect(await available(list())).not.toContain('first');
      expect(await act(list({ order: 'plan' }), 'more')).toMatchObject({
        address: { params: { goalId: PROJECT_ID, order: 'plan', page: 2 } },
      });

      const second = list({ page: 2 });
      expect(await data(second)).toMatchObject({
        page: 2,
        goals: [{ line: '9. Цель 9 — в работе' }],
      });
      expect(await available(second)).not.toContain('more');
      expect(await act(second, 'first')).toMatchObject({
        address: { params: { page: 1 } },
      });
    });

    it('страницы из адреса уже нет — последняя', async () => {
      expect(await data(list({ page: 7 }))).toMatchObject({
        page: 2,
        goals: [{ projectId: id(9) }],
      });
    });

    it('страница — этого списка: на карточку и в «Опции» не едет', async () => {
      const second = list({ page: 2 });
      for (const moved of [
        await act(second, 'open', { projectId: id(9) }),
        await act(second, 'options'),
      ]) {
        expect(moved).toMatchObject({
          address: { params: { goalId: PROJECT_ID } },
        });
        expect(moved).not.toHaveProperty('address.params.page');
      }
    });
  });

  it('список показывает закрытые — «Опции» говорят то же', async () => {
    const options = GoalOptionsScreenDef.at({ goalId: PROJECT_ID });
    expect(await data(options)).toEqual({ order: 'priority', closed: true });
    expect(await available(options)).not.toContain('showClosed');
  });
});
