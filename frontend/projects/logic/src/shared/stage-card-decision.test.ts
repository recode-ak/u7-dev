import { beforeEach, describe, expect, it } from 'bun:test';
import {
  AcceptStageUcDef,
  GetProjectRightsUcDef,
  ReturnStageUcDef,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import {
  StageCardScreenDef,
  StageListScreenDef,
  StageOptionsScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, type OutputOf, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { NOW, PROJECT, PROJECT_ID, projectsKit } from '../projects-kit.fixture';

type Stage = OutputOf<typeof GetProjectUcDef>['stages'][number];
type Kit = ReturnType<typeof projectsKit>['kit'];
type Address = Parameters<Kit['runtime']['open']>[0];

const stage = (number: number, state: Stage['state'], more = {}): Stage => ({
  stage: number,
  name: `Стадия ${number}`,
  result: 'Обещали',
  check: 'Проверить',
  state,
  ...more,
});
const STAGES = [
  stage(1, 'accepted'),
  stage(2, 'started', { due: '2027-01-03' }),
  stage(3, 'submitted'),
  stage(4, 'submitted'),
];
const at = (params: object = {}) =>
  StageCardScreenDef.at({ projectId: PROJECT_ID, ...params });

let kit: Kit;
const plan = (stages: Stage[], more: object = {}) =>
  kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, stages, ...more }));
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

beforeEach(() => {
  ({ kit } = projectsKit());
  kit.ucs.answer(
    GetProjectRightsUcDef,
    ok({ canStart: true, canEdit: true, canAccept: true }),
  );
  kit.ucs.answer(AcceptStageUcDef, ok({}));
  kit.ucs.answer(ReturnStageUcDef, ok({}));
  plan(STAGES);
});

describe('карточка стадии', () => {
  it('первой — та, что ждёт приёмки; принятые не листаются', async () => {
    expect(await data(at())).toMatchObject({
      stage: { stage: 3 },
      next: 4,
      waiting: 4,
    });
    expect(await data(at({ stage: 2 }))).toMatchObject({ previous: 4 });
    expect(await data(at({ stage: 2 }))).not.toHaveProperty('next');
  });

  it('принятые включили — листаются и они', async () => {
    expect(await data(at({ stage: 2, accepted: true }))).toMatchObject({
      previous: 4,
      next: 1,
    });
  });

  it('порядок выбрали — листаем в нём', async () => {
    expect(await data(at({ order: 'plan' }))).toMatchObject({
      stage: { stage: 2 },
      next: 3,
    });
  });

  it('принятую открыли из списка — видна, листают от неё к первой', async () => {
    const seen = await data(at({ stage: 1 }));
    expect(seen).toMatchObject({ stage: { stage: 1 }, next: 3 });
    expect(seen).not.toHaveProperty('previous');
  });

  it('стадию из адреса убрали — первая, а не «все приняты»', async () => {
    expect(await data(at({ stage: 9 }))).toMatchObject({ stage: { stage: 3 } });
  });

  it('всё принято — стадии на карточке нет, а сколько их, известно', async () => {
    plan([stage(1, 'accepted')]);
    const seen = await data(at());
    expect(seen).toMatchObject({ total: 1 });
    expect(seen).not.toHaveProperty('stage');
  });

  it('сдача, возврат и приёмка — словами', async () => {
    const words = (text: string) => ({ text, at: NOW });
    const who = { by: { personId: PROJECT_ID }, at: NOW };
    plan([
      stage(1, 'accepted', {
        returned: { ...who, times: 1, words: words('Нет чека') },
        submission: {
          ...who,
          ready: words('Платят'),
          where: words('На сайте'),
        },
        acceptance: {
          ...who,
          words: words('Оплатил'),
          basis: 'customer',
          customer: 'Пекарня',
        },
      }),
    ]);
    expect(await data(at({ stage: 1 }))).toMatchObject({
      stage: {
        ready: 'Платят',
        where: 'На сайте',
        remark: 'Нет чека',
        words: 'Оплатил',
        acceptedFor: 'Пекарня',
      },
    });
  });
});

describe('решение', () => {
  const available = async (address: Address) =>
    (await open(address)).view().actions.map(({ name }) => name);

  it('есть заказчик — спрашиваем, кто проверил; нет — нет', async () => {
    expect(await available(at())).toContain('acceptOrdered');
    expect(await available(at())).not.toContain('accept');
    plan(STAGES, { customer: undefined });
    expect(await available(at())).toContain('accept');
    expect(await available(at())).not.toContain('acceptOrdered');
  });

  it('не сдана, проект закрыт или не координатор — решать нечего', async () => {
    const none = async (address: Address) => {
      const names = await available(address);
      for (const name of ['accept', 'acceptOrdered', 'giveBack']) {
        expect(names).not.toContain(name);
      }
    };
    await none(at({ stage: 2 }));
    plan(STAGES, { state: 'stopped' });
    await none(at());
    plan(STAGES);
    kit.ucs.answer(GetProjectRightsUcDef, ok({ canAccept: false }));
    await none(at());
  });

  it('приняли — открывается следующая, что ждёт; настройки целы', async () => {
    expect(
      await act(at({ order: 'plan', stage: 3 }), 'acceptOrdered', {
        words: 'Работает',
        basis: 'own',
      }),
    ).toMatchObject({
      kind: 'moved',
      address: { params: { stage: 4, order: 'plan' } },
      note: 'Готово, стадия «Стадия 3» принята.',
    });
  });

  it('следующая ждущая — в выбранном порядке', async () => {
    plan([
      stage(1, 'submitted', { due: '2027-05-01' }),
      stage(2, 'submitted', { due: '2027-02-01' }),
      stage(3, 'submitted', { due: '2027-03-01' }),
    ]);
    expect(await data(at({ order: 'due' }))).toMatchObject({
      stage: { stage: 2 },
      waiting: 3,
    });
  });

  it('вернули, а больше никто не ждёт — остаёмся на ней', async () => {
    plan([stage(1, 'accepted'), stage(3, 'submitted')]);
    expect(await act(at(), 'giveBack', { words: 'Нет чека' })).toMatchObject({
      address: { params: { stage: 3 } },
      note: 'Готово, стадия «Стадия 3» снова в работе.',
    });
  });

  it.each([
    [ProjectErrors.CLOSED.make({ state: 'stopped' }), 'Проект уже закрыт'],
    [
      ProjectErrors.STAGE_WRONG_STATE.make({ stage: 3, state: 'accepted' }),
      'Стадия уже не ждёт приёмки.',
    ],
    [ProjectErrors.STAGE_NOT_FOUND.make({ stage: 3 }), 'Стадия уже не ждёт'],
    [ProjectErrors.CUSTOMER_ABSENT.make(), 'Заказчика у проекта больше нет.'],
    [
      CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'projects' }),
      'Не знаю, записалось ли.',
    ],
  ])('отказ %#: та же стадия и заметка', async (error, note) => {
    kit.ucs.answer(AcceptStageUcDef, err(ErrorDef.serialize(error)));
    expect(
      await act(at(), 'acceptOrdered', { words: 'Да', basis: 'customer' }),
    ).toMatchObject({
      address: { params: { stage: 3 } },
      note: expect.stringContaining(note),
    });
  });
});

describe('«Все стадии» и «Опции»', () => {
  it('список — все и в том же порядке, строка говорит состояние', async () => {
    expect(
      await data(StageListScreenDef.at({ projectId: PROJECT_ID })),
    ).toMatchObject({
      stages: [
        { stage: 3, line: '3. Стадия 3 — ждёт приёмки' },
        { stage: 4 },
        { stage: 2, line: '2. Стадия 2 — в работе' },
        { stage: 1, line: '1. Стадия 1 — принята' },
      ],
    });
  });

  it('длинное имя — короче имя, состояние видно', async () => {
    plan([stage(1, 'submitted', { name: 'Имя '.repeat(100).trim() })]);
    const seen = await data(StageListScreenDef.at({ projectId: PROJECT_ID }));
    expect(seen).toMatchObject({
      stages: [{ line: expect.stringMatching(/^1\. Имя .*… — ждёт приёмки$/) }],
    });
    expect(JSON.stringify(seen).length).toBeLessThan(200);
  });

  it('из списка — на карточку, порядок цел', async () => {
    const list = StageListScreenDef.at({ projectId: PROJECT_ID, order: 'due' });
    expect(await act(list, 'open', { stage: 1 })).toMatchObject({
      address: { params: { stage: 1, order: 'due' } },
    });
  });

  it('порядок сменили — с первой; показ принятых — на той же стадии', async () => {
    const options = StageOptionsScreenDef.at({
      projectId: PROJECT_ID,
      stage: 2,
    });
    expect(await act(options, 'plan')).toMatchObject({
      address: { params: { projectId: PROJECT_ID, order: 'plan' } },
    });
    expect(await act(options, 'showAccepted')).toMatchObject({
      address: { params: { stage: 2, accepted: true } },
    });
  });
});
