import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import type { App } from '@u7-dev/assembly';
import { CompanyModuleDef } from '@u7-dev/domain/company/contract';
import { Trace } from 'dmg-core/app';
import { expectOk, type TempDir, testUuid, useTempDir } from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
import * as v from 'valibot';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  POLIS_ID,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// Итоги из дел целиком: от сообщения до цели и обратно одними кнопками. Дерево
// полисов и целей — настоящее, из пакета; итоги собирает сам open-polis — здесь
// за него отвечает подставной сервис.

const [, ANNOUNCE] = CompanyModuleDef.jobs;
const HOUR = 60 * 60 * 1000;
/** Пять утра понедельника 4 января 2027 в Уральске: собраны воскресенье и неделя. */
const TO = Date.UTC(2027, 0, 4);
const NINE = TO + 4 * HOUR;
const DAY = '2027-01-03';
const WEEK = { from: '2026-12-28', to: DAY };
const BEFORE = { from: '2026-12-21', to: '2026-12-27' };
/** Вышли уже после сообщения: сам собой открылся бы последний. */
const LATER = '2027-01-04';
const NEXT = { from: LATER, to: '2027-01-10' };

const PLACE = { polisId: POLIS_ID, name: 'u7-dev' };
const SCHOOL = { polisId: testUuid('school'), name: 'Школа' };
const STREAM = { polisId: testUuid('stream'), name: 'Весенний поток' };
const COURSES = { polisId: testUuid('courses'), name: 'Отдел курсов' };
const FORMS = { projectId: testUuid('forms'), name: 'Анкеты' };
const TIMETABLE = { projectId: testUuid('timetable'), name: 'Расписание' };
const REVIEWS = { projectId: testUuid('reviews'), name: 'Отзывы' };

const inside = (
  place: typeof SCHOOL,
  kind: 'project' | 'department',
  parentId: string,
) => company({ ...place, kind, parentId, leader: COMPANY.leader });
const goalAt = (
  goal: typeof FORMS,
  { polisId }: { readonly polisId: string },
) => project({ ...goal, polisId, result: 'Готово.', manager: LEADER.uuid });

const started = { step: 'started', at: TO };
/** Строка цели внутри места. */
const goalRow = (goal: typeof FORMS, count: number) => ({
  goal,
  state: started,
  count,
});

/** Что polis рассказал о каждом месте: дела — одни и у дня, и у недели. */
const STREAM_ROW = {
  polis: STREAM,
  goals: [goalRow(TIMETABLE, 2)],
  goalsTotal: 1,
  steps: { started: 1 },
};
const ROWS = [
  {
    polis: SCHOOL,
    goals: [{ ...goalRow(FORMS, 5), due: '2027-01-15' }],
    goalsTotal: 3,
    steps: { started: 1 },
    blockersTotal: 1,
  },
  {
    polis: COURSES,
    goal: REVIEWS,
    state: started,
    goalsTotal: 0,
    count: 5,
  },
];
const topic = { topic: 'Вид', text: 'Договорились.', at: TO, count: 5 };
const ofGoal = { state: started, count: 5, topics: [topic] };
const DEEDS: ReadonlyMap<string, object> = new Map<string, object>([
  [POLIS_ID, { projects: ROWS }],
  [
    SCHOOL.polisId,
    {
      goals: [goalRow(FORMS, 5)],
      steps: { started: 1 },
      projects: [STREAM_ROW],
    },
  ],
  [STREAM.polisId, { goals: [goalRow(TIMETABLE, 2)], steps: { started: 1 } }],
  [FORMS.projectId, ofGoal],
  [TIMETABLE.projectId, ofGoal],
  [REVIEWS.projectId, ofGoal],
]);
const PLACES = [PLACE, SCHOOL, STREAM, COURSES];
const GOALS = [
  { goal: FORMS, polis: SCHOOL },
  { goal: TIMETABLE, polis: STREAM },
  { goal: REVIEWS, polis: COURSES },
];
/** О ком итог: цель — вместе со своим полисом. */
const aboutOf = (id: string) =>
  GOALS.find(({ goal }) => goal.projectId === id) ?? {
    polis: PLACES.find(({ polisId }) => polisId === id) ?? PLACE,
  };

const Asked = v.object({
  polisId: v.optional(v.string()),
  goalId: v.optional(v.string()),
  from: v.string(),
  to: v.string(),
});

const base = {
  from: TO - 24 * HOUR,
  to: TO,
  timeZone: 'Asia/Oral',
  made: 'deeds',
  missed: 0,
};
/** Итог дня; за субботу и понедельник он тоже есть — сами они не откроются. */
const dayOf = (id: string, day = DAY, over: object = {}) => {
  const ago = Date.parse(DAY) - Date.parse(day);
  return {
    ...base,
    ...aboutOf(id),
    id: testUuid(`${id} ${day}`),
    day,
    from: base.from - ago,
    to: base.to - ago,
    deeds: DEEDS.get(id),
    ...over,
  };
};
/** Неделя: у компании — строки, у прочих — дела. */
const weekOf = (id: string, days: typeof WEEK, over: object = {}) => ({
  ...days,
  reports: [
    {
      ...days,
      id: testUuid(`week ${id} ${days.to}`),
      at: TO,
      ...(id === POLIS_ID
        ? {
            made: 'rows',
            rows: ROWS.map((row) => ({ ...row, made: 'deeds' })),
            steps: { accepted: 4, submitted: 7 },
          }
        : { made: 'deeds', deeds: DEEDS.get(id) }),
      ...over,
    },
  ],
  days: days === WEEK ? [{ day: DAY, summaries: [dayOf(id)], count: 5 }] : [],
});

const dir = useTempDir('bot-summary-path-');
let world: BotWorld;
let service: PolisService;
let app: App;

/** Какие дни и недели отдаёт polis о том, кого назвали. */
const tell = (
  days: (id: string) => readonly { readonly day: string }[],
  weeks: (
    id: string,
  ) => readonly { readonly from: string; readonly to: string }[],
) => {
  const asked = (input: unknown) => {
    const {
      polisId = POLIS_ID,
      goalId = polisId,
      ...span
    } = v.parse(Asked, input);
    return { id: goalId, ...span };
  };
  service.byInput.set('listDaySummaries', (input) => {
    const { id, from, to } = asked(input);
    const summaries = days(id).filter(({ day }) => day >= from && day <= to);
    return { summaries, upTo: TO };
  });
  service.byInput.set('listWeeks', (input) => {
    const { id, from, to } = asked(input);
    return {
      weeks: weeks(id).filter((one) => one.to >= from && one.from <= to),
      timeZone: 'Asia/Oral',
    };
  });
};

/** Бот поднялся на часах `at`; данные — прежние или, без `kept`, пустые. */
const start = async (at: number, kept?: TempDir) => {
  world = await botWorld(
    () => ({ people: [LEADER] }),
    { url: service.url, app: 'u7-dev' },
    undefined,
    (made) => {
      app = made;
    },
    kept,
  );
  world.core.setNow(at);
};
beforeEach(async () => {
  service = new PolisService(
    [
      company({ ...COMPANY, ownerApp: 'u7-dev' }),
      inside(SCHOOL, 'project', POLIS_ID),
      inside(STREAM, 'project', SCHOOL.polisId),
      inside(COURSES, 'department', POLIS_ID),
    ],
    [
      goalAt(FORMS, SCHOOL),
      goalAt(TIMETABLE, STREAM),
      goalAt(REVIEWS, COURSES),
    ],
  );
  tell(
    (id) => [dayOf(id, '2027-01-02'), dayOf(id)],
    (id) => [weekOf(id, BEFORE), weekOf(id, WEEK)],
  );
  await start(NINE, dir());
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

/** Прогон задания в час `at`. */
const tick = async (at: number) => {
  world.core.setNow(at);
  expectOk(
    await app.api.runJob(CompanyModuleDef, ANNOUNCE, Trace.forJob(ANNOUNCE)),
  );
  await world.settled();
};
const sent = () =>
  world.telegram.journal.filter(({ method }) => method === 'sendMessage');

/** Нажать кнопку; на экране — первые две строки: чей итог и за что. */
const walk = async (button: string) => {
  const leader = world.person('nurbolat');
  await leader.press(button);
  const { text } = leader.last();
  return { text, head: text.split('\n').slice(0, 2), labels: leader.labels() };
};
const onlyDay = (...later: readonly string[]) =>
  tell(
    (id) => ['2027-01-02', DAY, ...later].map((day) => dayOf(id, day)),
    () => [],
  );

describe('день: от сообщения до цели и обратно', () => {
  const title = 'Итог дня: 3 января';

  it('на каждой ступени — тот же день, а кнопка говорит, куда ведёт', async () => {
    onlyDay();
    await tick(NINE);
    const note = world.person('nurbolat').last().text;
    expect(note).toBe(
      [
        title,
        '',
        'Школа',
        'В работе: Анкеты (срок 15 января)',
        'Мешает: 1',
        '',
        'Отзывы',
        'В работе: записей за день 5',
      ].join('\n'),
    );
    onlyDay(LATER);

    const top = await walk('Подробнее');
    expect(top.head).toEqual(['u7-dev', title]);
    expect(top.text).toContain('Отзывы\nВ работе: записей за день 5');
    await walk('Выбрать проект');
    const school = await walk('Школа');
    expect(school.head).toEqual(['Школа', title]);
    expect(school.text).toContain('В работе\nАнкеты');
    await walk('Выбрать цель');
    const forms = await walk('Анкеты — в работе');
    expect(forms.head).toEqual(['Анкеты', title]);
    expect(forms.labels).toContain('Итог проекта');

    const back = await walk('Итог проекта');
    expect(back.head).toEqual(['Школа', title]);
    const end = await walk('Итог компании');
    expect(end.head).toEqual(['u7-dev', title]);
    expect(end.text).toBe(top.text);
  });

  it('цель подразделения — вверх к нему, оттуда — к компании', async () => {
    onlyDay();
    await tick(NINE);
    await walk('Подробнее');
    await walk('Выбрать проект');
    const reviews = await walk('Отзывы — в работе');
    expect(reviews.head).toEqual(['Отзывы', title]);
    expect(reviews.labels).not.toContain('Итог проекта');
    const courses = await walk('Итог подразделения');
    expect(courses.head).toEqual(['Отдел курсов', title]);
    expect((await walk('Итог компании')).head).toEqual(['u7-dev', title]);
  });

  it('вид места незнакомый — экран открыт, вверх — «На уровень выше»', async () => {
    onlyDay();
    service.answers.set('getProject', {
      ...FORMS,
      manager: { personId: LEADER.uuid },
      managerLeft: false,
      dueMoves: 0,
      state: 'open',
      polis: { ...SCHOOL, kind: 'guild' },
      result: 'Готово.',
      since: TO,
    });
    await tick(NINE);
    await walk('Подробнее');
    await walk('Выбрать проект');
    await walk('Школа');
    await walk('Выбрать цель');
    const forms = await walk('Анкеты — в работе');
    expect(forms.head).toEqual(['Анкеты', title]);
    expect(forms.text).toContain('Договорились.');
    expect((await walk('На уровень выше')).head).toEqual(['Школа', title]);
  });
});

describe('неделя: от сообщения до цели и обратно', () => {
  const title = 'Итог недели: 28 декабря – 3 января';

  it('проект внутри проекта; «По дням» в середине пути — и обратно', async () => {
    await tick(NINE);
    expect(sent()).toHaveLength(1);
    const note = world.person('nurbolat').last().text;
    expect(note).toStartWith(title);
    expect(note).toContain('Отзывы\nВ работе: записей за неделю 5');
    tell(
      (id) => [dayOf(id, '2027-01-02'), dayOf(id), dayOf(id, LATER)],
      (id) => [BEFORE, WEEK, NEXT].map((days) => weekOf(id, days)),
    );

    const top = await walk('Подробнее');
    expect(top.head).toEqual(['u7-dev', title]);
    await walk('Выбрать проект');
    const school = await walk('Школа');
    expect(school.head).toEqual(['Школа', title]);
    expect(school.text).toContain('В работе\nАнкеты');
    await walk('Выбрать проект');
    expect((await walk('Весенний поток')).head).toEqual([
      'Весенний поток',
      title,
    ]);

    expect((await walk('По дням')).head).toEqual([
      'Весенний поток',
      'Итог дня: 3 января',
    ]);
    const stream = await walk('По неделям');
    expect(stream.head).toEqual(['Весенний поток', title]);

    await walk('Выбрать цель');
    const timetable = await walk('Расписание — в работе');
    expect(timetable.head).toEqual(['Расписание', title]);
    expect((await walk('Итог проекта')).head).toEqual([
      'Весенний поток',
      title,
    ]);
    expect((await walk('На уровень выше')).head).toEqual(['Школа', title]);
    const end = await walk('Итог компании');
    expect(end.head).toEqual(['u7-dev', title]);
    expect(end.text).toBe(top.text);
  });
});

/** Итог того же места словами, как его отдаёт прежний polis: новых полей нет. */
const told = {
  deeds: undefined,
  words: { text: 'Бот показывает вложенные цели.' },
  made: 'model',
};
const oldWeek = (id: string) =>
  weekOf(id, WEEK, {
    made: 'rows',
    steps: undefined,
    rows: [
      {
        polis: PLACE,
        goal: REVIEWS,
        made: 'model',
        brief: 'Собрали отзывы.',
        standing: { due: '2027-02-01', accepted: 1, total: 3 },
      },
    ],
  });

describe('прежний polis', () => {
  it('день и неделя словами — сообщение и экраны прежние', async () => {
    tell(
      (id) => [dayOf(id, DAY, told)],
      (id) => [oldWeek(id)],
    );
    await tick(NINE);
    const leader = world.person('nurbolat');
    expect(leader.last().text).toBe(
      [
        'Итог недели: 28 декабря – 3 января',
        '',
        'Отзывы',
        'Собрали отзывы.',
        'Срок: 1 февраля. Принято целей: 1 из 3.',
      ].join('\n'),
    );
    expect(leader.labels()).toEqual(['Подробнее', 'Итог дня']);

    const week = await walk('Подробнее');
    expect(week.text).toContain('Отзывы\nСобрали отзывы.');
    expect(week.labels).toEqual(['По дням', 'Когда собирают']);
    const day = await walk('По дням');
    expect(day.text).toBe(
      [
        'u7-dev',
        'Итог дня: 3 января',
        '',
        'Бот показывает вложенные цели.',
        '',
        'Пересказала модель, возможны неточности.',
      ].join('\n'),
    );
    expect(day.labels).toEqual([
      '« Раньше',
      'По неделям',
      'Когда собирают',
      'Назад',
    ]);
  });
});

describe('второго сообщения нет', () => {
  it('тот же день вернулся словами — молчим; отметок нет — скажем', async () => {
    await tick(NINE);
    expect(sent()).toHaveLength(1);
    await world.cleanup();

    // polis откатили: id и конец дня прежние, а неделя и день — снова словами.
    tell(
      (id) => [dayOf(id, DAY, told)],
      (id) => [oldWeek(id)],
    );
    await start(NINE + HOUR, dir());
    await tick(NINE + HOUR);
    expect(sent()).toEqual([]);
    await world.cleanup();

    await start(NINE + HOUR);
    await tick(NINE + HOUR);
    expect(sent()).toHaveLength(1);
    expect(world.person('nurbolat').last().text).toContain('Собрали отзывы.');
  });

  it('тихая неделя — молчим и не отмечаем: рассказ о ней ещё придёт', async () => {
    const quiet = weekOf(POLIS_ID, WEEK, {
      quiet: true,
      steps: { started: 1 },
      rows: [{ ...ROWS[1], count: 0, made: 'deeds' }],
    });
    tell(
      () => [],
      () => [{ ...quiet, days: [] }],
    );
    await tick(NINE);
    expect(sent()).toEqual([]);

    tell(
      () => [],
      (id) => [weekOf(id, WEEK)],
    );
    await tick(NINE + HOUR);
    expect(sent()).toHaveLength(1);
    expect(world.person('nurbolat').last().text).toStartWith('Итог недели:');
  });
});
