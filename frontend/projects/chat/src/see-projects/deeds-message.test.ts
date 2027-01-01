import { describe, expect, it } from 'bun:test';
import type { Deeds, WeekReport } from '@u7-dev/ui';
import { type FormattedText, TextBuilder } from 'dmg-ui/chat-ui';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { DaySummariesView } from './day-summaries.view';
import { dayDeedsText } from './day-summary.view';
import { deedsText } from './deeds-text';
import { weekDeedsText } from './week-report.view';
import { WeekReportsView } from './week-reports.view';

// Неделя теми же словами, что и день, и сообщения на пределе ответа polis.

type Project = NonNullable<Deeds['projects']>[number];

const NONE = { shown: [], more: 0 };
// Класс набора пакет наружу не отдаёт: здесь то, чем вид пользуется.
const KIT = {
  capabilities: TELEGRAM_CAPABILITIES,
  options: [],
  message: (text: unknown, options: unknown) => ({
    kind: 'text',
    text,
    options,
  }),
} as never;
const plain = (text: FormattedText) => text.map((part) => part.text).join('');
const said = (deeds: Deeds, span: 'day' | 'week' = 'week') => {
  const text = new TextBuilder();
  deedsText(text, deeds, undefined, { span });
  return plain(text.build()).trim();
};
const report = (over: Partial<WeekReport>): WeekReport => ({
  made: 'asIs',
  blockers: NONE,
  rows: [],
  moreRows: 0,
  missed: 0,
  deeds: {},
  ...over,
});
const note = (
  over: Partial<WeekReport>,
  carried: WeekReport['blockers'] = NONE,
) =>
  plain(
    weekDeedsText({
      words: '28 декабря – 3 января',
      report: report(over),
      carried,
    }),
  );
const list = (count: number, name: string, size = 0) =>
  Array.from({ length: count }, (_, at) => ({
    name: `${name}${'й'.repeat(size)} ${at + 1}`,
  }));
const lines = (over: Partial<Project>) =>
  said({ projects: [{ name: 'Сайт', ...over }] })
    .split('\n')
    .slice(1);

describe('слово о промежутке — недели', () => {
  it('сделано, закрытые раньше, задачи без цели', () => {
    expect(
      said({
        tasks: { done: [{ text: 'Убрать стенд' }] },
        groups: [
          {
            step: 'started',
            goals: [{ name: 'Оплата', tasks: { done: 3, total: 9, today: 2 } }],
          },
          { earlier: true, goals: [{ name: 'Меню' }] },
        ],
        current: { tasks: { done: 2, left: 3 } },
      }),
    ).toBe(
      [
        'В работе',
        'Оплата: сделано задач 3 из 9, за неделю 2',
        '',
        'Закрыта до этой недели, но к ней возвращались',
        'Меню',
        '',
        'Сделано за неделю',
        'Убрать стенд',
        '',
        'Текущие',
        'Задачи без цели: сделано за неделю 2, осталось 3',
      ].join('\n'),
    );
    expect(said({ state: { step: 'accepted', earlier: true } })).toBe(
      'Принята ещё до этой недели',
    );
  });

  it('записей за неделю нет: у цели, у дела компании и в «Текущих»', () => {
    const silent = true as const;
    const step = 'started' as const;
    const goals = [
      { name: 'Форма', silent },
      { name: 'Чеки', silent, due: '15 января' },
    ];
    expect(said({ groups: [{ step, goals }] })).toBe(
      'В работе\nФорма (записей за неделю нет)\nЧеки: срок 15 января — записей за неделю нет',
    );
    expect(lines({ state: { step }, silent })).toEqual([
      'В работе (записей за неделю нет)',
    ]);
    expect(lines({ state: { step }, silent, due: '15 января' })).toEqual([
      'В работе: срок 15 января — записей за неделю нет',
    ]);
    const current = { goals: [{ step, silent, name: 'Домен' }] };
    expect(lines({ current })).toEqual([
      'Текущие: Домен (в работе, записей за неделю нет)',
    ]);
    expect(said({ current })).toBe(
      'Текущие\nВ работе: Домен (записей за неделю нет)',
    );
  });

  it('у проекта: стоящие — своей строкой, открытых нет, счёт принятого', () => {
    expect(
      lines({
        groups: [
          { step: 'started', goals: list(1, 'Меню'), total: 1 },
          { step: 'started', silent: true, goals: list(2, 'Форма'), total: 2 },
        ],
      }),
    ).toEqual(['В работе: Меню 1', 'Записей за неделю нет: Форма 1, Форма 2']);
    expect(lines({ nothing: 'open' })).toEqual(['Открытых целей нет']);
    expect(
      lines({
        brief: 'Собрали корзину.',
        due: '31 декабря',
        counted: { accepted: 4, done: 1, total: 5 },
      }),
    ).toEqual([
      'Срок 31 декабря',
      'Собрали корзину.',
      'Принято целей всего: 4 из 5',
      'Сделано без приёмки: 1',
    ]);
  });
});

describe('проект, внутри которого проекты', () => {
  const projects = [{ name: 'Поток', blockers: 2 }];
  const inner = ['Поток', 'Мешает: 2'];

  it('сперва своё, помехи — при нём, проекты под заголовком, «Текущие» последними', () => {
    expect(
      said({
        groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
        blockers: { shown: [{ text: 'нет школы', said: '1 января' }], more: 0 },
        projects,
        moreProjects: 1,
        current: { records: { count: 3, more: 0 } },
      }).split('\n'),
    ).toEqual([
      'В работе',
      'Анкеты',
      '',
      'Мешает',
      'нет школы (записано 1 января)',
      '',
      'Проекты',
      '',
      ...inner,
      '',
      'Ещё проектов: 1',
      '',
      'Текущие',
      'Записей о работе без цели: 3',
    ]);
  });

  it.each<[string, Deeds]>([
    ['состояние', { state: { step: 'submitted' } }],
    ['задачи', { tasks: { done: [{ text: 'Стенд' }] } }],
    ['темы', { topics: [{ topic: 'Вид', text: 'Выбрали.' }] }],
    ['записи', { records: { count: 3, more: 0 } }],
  ])('заголовок есть и тогда, когда своё — только %s', (_name, own) => {
    expect(said({ ...own, projects })).toEndWith(
      `\n\nПроекты\n\n${inner.join('\n')}`,
    );
  });

  it('своего нет — без заголовка: «Текущие» ниже его не просят', () => {
    const current = { records: { count: 3, more: 0 } };
    expect(said({ projects, current })).toStartWith(inner.join('\n'));
  });
});

/** Экран недели и экран дня с этими делами: текст целиком. */
const screens = (deeds: Deeds, over: Partial<WeekReport> = {}) => {
  const { due, goals } = over;
  const data = (at: object) => ({ data: { empty: false, ...at } }) as never;
  const week = {
    words: 'неделя',
    report: report({ ...over, deeds }),
    carried: NONE,
  };
  const summary = { kind: 'deeds', day: 'день', due, goals, missed: 0, deeds };
  const [ofWeek, ofDay] = [
    WeekReportsView.render(data({ week }), KIT),
    DaySummariesView.render(data({ summary }), KIT),
  ].map((shown) =>
    [shown]
      .flat()
      .map((one) => ('text' in one ? plain(one.text as never) : ''))
      .join('')
      .split('\n')
      .slice(1),
  );
  return { week: ofWeek, day: ofDay };
};

describe('счёт принятого за всё время', () => {
  const goals = { accepted: 5, done: 1, total: 9 };
  const count = ['Принято целей всего: 5 из 9', 'Сделано без приёмки: 1'];

  it('после своего, до проектов и «Текущих» — иначе он читался бы о них', () => {
    const shown = screens(
      {
        groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
        projects: [{ name: 'Поток', blockers: 2 }],
        current: { records: { count: 3, more: 0 } },
      },
      { goals },
    );
    const lines = [
      '',
      'В работе',
      'Анкеты',
      '',
      ...count,
      '',
      'Проекты',
      '',
      'Поток',
      'Мешает: 2',
      '',
      'Текущие',
      'Записей о работе без цели: 3',
    ];
    expect(shown).toEqual({ week: lines, day: lines });
  });

  it('своего, кроме счёта, нет — заголовок всё равно есть; считать нечего — нет', () => {
    const deeds = { projects: [{ name: 'Поток', blockers: 2 }] };
    const lines = ['', ...count, '', 'Проекты', '', 'Поток', 'Мешает: 2'];
    expect(screens(deeds, { goals })).toEqual({ week: lines, day: lines });
    const none = screens(deeds, { goals: { accepted: 0, done: 0, total: 0 } });
    expect(none).toEqual({
      week: ['', 'Поток', 'Мешает: 2'],
      day: ['', 'Поток', 'Мешает: 2'],
    });
  });
});

describe('дел не пришло — экран не пустой', () => {
  it('так и сказано; срок и счёт — рядом', () => {
    expect(screens({})).toEqual({
      week: ['', 'Подробностей за неделю нет.'],
      day: ['', 'Подробностей за день нет.'],
    });
    const over = {
      due: '1 февраля',
      goals: { accepted: 5, done: 0, total: 9 },
    };
    expect(screens({}, over).week).toEqual([
      'Срок: 1 февраля',
      '',
      'Подробностей за неделю нет.',
      '',
      'Принято целей всего: 5 из 9',
    ]);
  });

  it.each<[string, Partial<WeekReport>]>([
    ['записей не было', { quiet: true }],
    ['не собралась', { rowless: true }],
    ['есть слова', { text: 'Выпустили бота.' }],
    ['есть счёт компании', { totals: { accepted: 1 } }],
    ['есть другие записи', { other: { count: 2, blockers: NONE } }],
    [
      'есть помеха',
      {
        blockers: {
          shown: [{ text: 'нет цен', maybeCleared: false }],
          more: 0,
        },
      },
    ],
  ])('неделя: %s — этого не говорим', (_name, over) => {
    expect(screens({}, over).week?.join()).not.toContain('Подробностей');
  });

  it('и в сообщении — не один заголовок', () => {
    expect(plain(dayDeedsText('20 декабря', {}))).toContain(
      'Подробностей за день нет.',
    );
    expect(note({})).toContain('Подробностей за неделю нет.');
  });
});

it('записей за неделю не было — та же фраза, что без итога', () => {
  expect(screens({}, { quiet: true }).week).toEqual(['За неделю записей нет.']);
});

it('записанное на место, внутри которого цели, — «прямо здесь»', () => {
  const records = { count: 20, topic: 'Вид', more: 15 };
  expect(said({ records: { ...records, apart: true } })).toBe(
    'Записей прямо здесь: 20 — Вид и ещё 15 тем',
  );
  expect(said({ records })).toBe('Записей о работе: 20 — Вид и ещё 15 тем');
});

describe('сообщение о неделе', () => {
  it.each<[string, WeekReport['totals'], string]>([
    [
      'оба числа',
      { accepted: 4, submitted: 7 },
      'Принято целей: 4 · ждут приёмки: 7',
    ],
    ['ждёт одна', { submitted: 1 }, 'Ждёт приёмки: 1'],
    ['только принятые', { accepted: 1 }, 'Принято целей: 1'],
  ])('шапка: %s', (_name, totals, line) => {
    expect(note({ totals }).split('\n')).toEqual([
      'Итог недели: 28 декабря – 3 января',
      line,
    ]);
  });

  it('строк нет, а тихой не названа — не «записей нет»', () => {
    const text = note({
      rowless: true,
      deeds: { current: { records: { count: 4, more: 0 } } },
      other: { count: 2, blockers: { shown: [], more: 1 } },
    });
    expect(text.split('\n')).toEqual([
      'Итог недели: 28 декабря – 3 января',
      'Итога по проектам нет: возможно, он не собрался.',
      '',
      'Текущие',
      'Записей о работе без цели: 4',
      '',
      'Других записей за неделю: 2, мешает: 1',
    ]);
  });

  it('слова компании, мимо строк и помехи прошлых недель', () => {
    const blocker = { text: 'нет цен', maybeCleared: false };
    expect(
      note(
        {
          text: 'Выпустили бота.',
          blockers: { shown: [blocker], more: 0 },
          deeds: { projects: [{ name: 'Сайт', blockers: 1 }] },
          other: { count: 5, blockers: NONE },
        },
        { shown: [{ ...blocker, said: '20 декабря' }], more: 0 },
      ).split('\n'),
    ).toEqual([
      'Итог недели: 28 декабря – 3 января',
      '',
      'Выпустили бота.',
      '',
      'Мешает',
      'нет цен',
      '',
      'Сайт',
      'Мешает: 1',
      '',
      'Других записей за неделю: 5',
      '',
      'Мешает с прошлых недель',
      'нет цен, сказано 20 декабря',
    ]);
  });
});

it('помехи прошлых недель — и на экране недели', () => {
  const carried = {
    shown: [{ text: 'нет цен', said: '20 декабря', maybeCleared: true }],
    more: 0,
  };
  const week = { words: 'неделя', report: report({}), carried };
  const data = { empty: false, week };
  const [message] = [WeekReportsView.render({ data } as never, KIT)].flat();
  if (message === undefined || !('text' in message)) throw new Error('пусто');
  expect(plain(message.text)).toBe(
    'Итог недели: неделя\n\nПодробностей за неделю нет.\n\nМешает с прошлых недель\nнет цен, сказано 20 декабря — возможно, снята',
  );
});

describe('до 4000 знаков на любом ответе', () => {
  /** Строка компании на пределе: 10 целей, из них стоящие, «Текущие», помехи. */
  const busy = (name: string, size: number): Project => ({
    name,
    groups: [
      { step: 'submitted', goals: list(5, 'Ц', size), total: 5 },
      { step: 'started', goals: list(1, 'Р', size), total: 1 },
      { step: 'started', silent: true, goals: list(3, 'С', size), total: 3 },
      { earlier: true, goals: list(1, 'З', size), total: 1 },
    ],
    moreGoals: 3,
    steps: [
      { step: 'submitted', count: 5 },
      { step: 'started', count: 7 },
    ],
    current: {
      goals: list(2, 'Т', size).map((goal) => ({ ...goal, step: 'started' })),
      tasks: { done: 2, left: 3 },
      records: { count: 20, more: 0 },
    },
    blockers: 7,
  });
  const rows = (count: number, size: number, name = 'Проект') =>
    Array.from({ length: count }, (_, at) => busy(`${name} ${at + 1}`, size));
  const totals = { accepted: 4, submitted: 7 };

  it('одни числа — а у места с одними записями строка та же', () => {
    const quiet = {
      name: 'Отзывы',
      state: { step: 'started' },
      noted: 5,
    } as const;
    const text = note({ deeds: { projects: [quiet, ...rows(20, 60)] } });
    expect(text).toContain('Отзывы\nВ работе: записей за неделю 5\n');
    expect(text).toContain('Проект 1\nЖдут приёмки: 5, в работе: 7');
  });
  const first = (text: string) => text.split('\n\n')[1]?.split('\n') ?? [];
  const last = { count: 9, blockers: { shown: [], more: 2 } };

  it('по три имени: непоместившиеся — отдельно, не при стоящих', () => {
    const text = note({ totals, deeds: { projects: rows(8, 18) } });
    expect(text.length).toBeLessThanOrEqual(4000);
    const three = (name: string) =>
      list(3, name, 18)
        .map(({ name }) => name)
        .join(', ');
    expect(first(text)).toEqual([
      'Проект 1',
      `Ждут приёмки: ${three('Ц')} и ещё 2`,
      `В работе: ${list(1, 'Р', 18)[0]?.name}`,
      `Записей за неделю нет: ${three('С')}`,
      `Закрыта до этой недели, но к ней возвращались: ${list(1, 'З', 18)[0]?.name}`,
      'И ещё целей: 3',
      `Текущие: ${list(2, 'Т', 18)
        .map(({ name }) => `${name} (в работе)`)
        .join(', ')}`,
      'Задачи без цели: сделано за неделю 2, осталось 3',
      'Записей о работе без цели: 20',
      'Мешает: 7',
    ]);
  });

  it('числами: сумма — все цели, кроме «Текущих»', () => {
    const text = note({ totals, deeds: { projects: rows(12, 60) } });
    expect(text.length).toBeLessThanOrEqual(4000);
    expect(first(text)).toEqual([
      'Проект 1',
      'Ждут приёмки: 5, в работе: 7, закрыта до этой недели: 1',
      'Текущие: целей 2',
      'Задачи без цели: сделано за неделю 2, осталось 3',
      'Записей о работе без цели: 20',
      'Мешает: 7',
    ]);
  });

  it.each([20, 60, 150, 1000])(
    '30 строк, имена по %d знаков: шапка и хвост целы',
    (size) => {
      const text = note({
        totals,
        text: 'с'.repeat(5000),
        deeds: { projects: rows(30, size, 'П'.repeat(size)), moreProjects: 8 },
        other: last,
      });
      expect(text.length).toBeLessThanOrEqual(4000);
      expect(text).toContain('Принято целей: 4 · ждут приёмки: 7');
      const shown = text.match(/^Мешает: 7$/gm)?.length ?? 0;
      expect(text).toEndWith(
        `Ещё проектов: ${38 - shown}\n\nДругих записей за неделю: 9, мешает: 2`,
      );
    },
  );

  it('помехи прошлых недель: все, три, числом — проекты важнее', () => {
    const carried = (size: number) => ({
      shown: Array.from({ length: 20 }, () => ({
        text: 'п'.repeat(size),
        maybeCleared: false,
      })),
      more: 1,
    });
    const deeds = { projects: rows(2, 2) };
    expect(note({ deeds }, carried(10)).match(/^п+$/gm)).toHaveLength(20);
    const three = note({ deeds }, carried(900));
    expect(three.match(/^п+$/gm)).toHaveLength(3);
    expect(three).toEndWith('\nИ ещё: 18');
    const none = note({ deeds }, carried(3000));
    expect(none).toContain('Проект 2');
    expect(none).toEndWith('\n\nМешает с прошлых недель: 21');
  });

  it('проект с проектами: своё на пределе и 20 проектов по 10 целей', () => {
    const text = 'т'.repeat(300);
    const deeds: Deeds = {
      groups: [
        {
          step: 'started',
          goals: list(20, 'Цель', 60).map((goal) => ({ ...goal, brief: text })),
        },
      ],
      topics: Array.from({ length: 5 }, () => ({ topic: 'Тема', text })),
      blockers: {
        shown: Array.from({ length: 5 }, () => ({ text, said: '1 января' })),
        more: 9,
      },
      projects: rows(20, 60),
      moreProjects: 2,
    };
    const carried = NONE;
    const data = (at: object) => ({ data: { empty: false, ...at } }) as never;
    for (const messages of [
      WeekReportsView.render(
        data({ week: { words: 'неделя', report: report({ deeds }), carried } }),
        KIT,
      ),
      DaySummariesView.render(
        data({
          summary: {
            kind: 'deeds',
            day: '31 декабря',
            made: 'asIs',
            missed: 0,
            deeds,
          },
          blockers: NONE,
        }),
        KIT,
      ),
    ]) {
      const texts = [messages]
        .flat()
        .map((one) => ('text' in one ? plain(one.text) : ''));
      for (const one of texts) expect(one.length).toBeLessThanOrEqual(4096);
      const all = texts.join('\n');
      expect(all).toMatch(/^Цельй+ 20/m);
      expect(all).toContain('Проект 20');
      expect(all).toContain('Ещё проектов: 2');
    }
    for (const shown of [
      note({ deeds }),
      plain(dayDeedsText('31 декабря', deeds)),
    ]) {
      expect(shown.length).toBeLessThanOrEqual(4000);
      expect(shown).toEndWith('Остальное — на экране, открой «Подробнее».');
    }
  });
});
