import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  GetSummaryTimeUcDef,
  ListDaySummariesUcDef,
} from '@u7-dev/domain/reports/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { SummaryTimesScreenDef } from '../shared/summary-times.screen';
import { CurrentDeedsScreenDef } from './current-deeds.screen';
import { Deeds } from './deeds.fields';
import { GoalCount } from './goal-count.fields';
import { Above, Inside } from './levels.fields';
import { ReportPartsScreenDef } from './report-parts.screen';
import { SummaryBlockers } from './summary-blockers.fields';
import { WeekReportsScreenDef } from './week-reports.screen';

/** Какой день открыть: за один день итогов бывает два, поэтому ещё и id. */
const Turn = v.object({
  day: F.day('День'),
  summaryId: F.uuid('итога'),
  seek: v.pipe(
    v.optional(v.picklist(['earlier', 'later'])),
    v.description('Сосед дальше прочитанного месяца: искать его от этого дня'),
  ),
});

const neighbour = (what: string) =>
  v.pipe(v.optional(Turn), v.description(what));

/** Общее у любого итога: день, срок, счёт целей. */
const Head = {
  day: v.pipe(v.string(), v.description('За какой день, словами')),
  span: v.pipe(
    v.optional(v.string()),
    v.description(
      'Точные границы; есть, только когда за этот день итогов два: сменили час',
    ),
  ),
  due: v.pipe(v.optional(v.string()), v.description('Срок в тот день')),
  goals: v.pipe(
    v.optional(GoalCount),
    v.description('Счёт целей в тот день; нет — считать нечего'),
  ),
  missed: v.pipe(v.number(), v.description('Сколько записей не вошло')),
};

/** Рассказ: его прислало приложение или собрали, когда итоги были словами. */
const Words = v.object({
  kind: v.literal('words'),
  ...Head,
  text: v.pipe(v.string(), v.description('Что сделано, а не принято')),
  made: v.pipe(
    v.picklist(['retold', 'listed', 'asIs']),
    v.description('Пересказала модель; перечень записей; слова как есть'),
  ),
  people: v.pipe(
    v.array(
      v.object({
        name: v.optional(v.string()),
        text: v.pipe(
          v.optional(v.string()),
          v.description('Что сделал; нет — о нём весь итог'),
        ),
      }),
    ),
    v.description('По строке на человека; у компании — пусто'),
  ),
  blockers: SummaryBlockers,
});

const Summary = v.variant('kind', [
  Words,
  v.object({ kind: v.literal('deeds'), ...Head, deeds: Deeds }),
  // Ни слов, ни дел: приложение о дне ничего не прислало.
  v.object({ kind: v.literal('none'), ...Head }),
]);

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const EARLIER = {
  day: '2026-12-28',
  summaryId: '6b0c1c52-0c5e-4a57-9d3e-6f0f5a1f7c11',
} as const;
const LATER = {
  day: '2026-12-30',
  summaryId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
} as const;

/** Дела компании: проект со своей, цель-проект и чего у проекта может не быть. */
const PROJECTS = [
  {
    name: 'Сайт пекарни',
    groups: [
      { step: 'submitted', goals: [{ name: 'Опора' }], total: 1 },
      {
        step: 'started',
        goals: [
          { name: 'Корзина', due: '15 января' },
          { name: 'Форма заказа' },
        ],
        total: 4,
      },
      { earlier: true, goals: [{ name: 'Меню' }], total: 1 },
    ],
    moreGoals: 2,
    steps: [
      { step: 'submitted', count: 1 },
      { step: 'started', count: 4 },
    ],
    current: {
      goals: [
        { step: 'started', name: 'Переезд на новый домен' },
        { name: 'Новая вывеска' },
      ],
      tasks: { done: 2, left: 3 },
      records: { count: 20, more: 0 },
    },
    blockers: 7,
  },
  {
    name: 'Разработка бота u7-dev',
    groups: [
      {
        step: 'started',
        goals: [{ name: 'Текущие работы до 3 января', due: '3 января' }],
        total: 1,
      },
    ],
    steps: [{ step: 'started', count: 1 }],
    blockers: 1,
  },
  {
    name: 'Учёт смен',
    apart: true,
    tasks: { done: 3, total: 9, today: 2 },
    records: 4,
  },
  {
    name: 'Карта приложений',
    state: { step: 'started' },
    tasks: { done: 1, total: 4, today: 1 },
    due: '15 января',
  },
  { name: 'Отчёт о людях', state: { step: 'submitted' }, noted: 3 },
  { name: 'Опрос о делах', state: { step: 'accepted', earlier: true } },
  { name: 'Школа', brief: 'Уроки открываются в браузере.' },
  { name: 'Склад', nothing: 'goals' },
  { name: 'Сервер', nothing: 'data' },
] as const;

const SUMMARY = {
  kind: 'words',
  day: '29 декабря',
  text: 'Корзина считает сумму, оплата ещё не выпущена.',
  made: 'retold',
  people: [{ name: 'Борис', text: 'сделал расчёт' }],
  blockers: {
    shown: [
      { text: 'нет цен', maybeCleared: false },
      { text: 'нет макета', maybeCleared: true },
    ],
    more: 0,
  },
  due: '1 февраля',
  goals: { accepted: 3, done: 0, total: 5 },
  missed: 1,
} as const;

/** Что сделали за день: в проекте или во всей компании. */
export const DaySummariesScreenDef = ScreenDef.define({
  name: 'daySummaries',
  label: 'Итоги дней',
  description:
    'Итог одного дня — что сделано, кто, что мешает, срок и сколько принято; соседние дни листают.',
  params: v.strictObject({
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Чей итог; нет ни его, ни полиса — всей компании'),
    ),
    polisId: v.pipe(
      v.optional(F.uuid('полиса')),
      v.description(
        'Чей итог, когда у проекта своя компания; назван и проект — берём его',
      ),
    ),
    day: v.pipe(
      v.optional(F.day('День')),
      v.description('Нет — последний собранный'),
    ),
    summaryId: v.optional(F.uuid('итога')),
    near: v.pipe(
      v.optional(F.timestamp('конца итога')),
      v.description(
        'Конец итога, с которого перешли: открыть ближайший к нему и только за этот день; нет — можно и соседний',
      ),
    ),
    seek: v.pipe(
      v.optional(v.picklist(['earlier', 'later'])),
      v.description('Открыть не этот день, а ближайший итог раньше или позже'),
    ),
  }),
  reads: [
    GetProjectUcDef,
    GetPolisUcDef,
    ListDaySummariesUcDef,
    GetSummaryTimeUcDef,
  ],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта или компании; нет — сейчас не прочитать'),
    ),
    summary: v.pipe(
      v.optional(Summary),
      v.description('Итог; нет — показать нечего'),
    ),
    iso: v.pipe(
      v.optional(F.day('День')),
      v.description('День показанного итога: отсюда идут к его неделе'),
    ),
    to: v.pipe(
      v.optional(F.timestamp('конца итога')),
      v.description('Когда этот день кончился: итогов за день бывает два'),
    ),
    missing: v.pipe(
      v.optional(v.string()),
      v.description(
        'День, словами: перешли за его итогом, а его здесь нет; другой не открыт',
      ),
    ),
    inside: Inside,
    above: Above,
    empty: v.pipe(
      v.optional(
        v.object({
          ever: v.pipe(
            v.boolean(),
            v.description('Собирали ли итоги компании хоть раз'),
          ),
          next: v.pipe(
            v.optional(v.string()),
            v.description('Когда соберут следующий; нет — не прочитать'),
          ),
        }),
      ),
      v.description('Итогов нет; нет ни их, ни этого — polis не ответил'),
    ),
    earlier: neighbour('Собранный день раньше или откуда его искать'),
    later: neighbour('То же позже; нет — это последний'),
    end: v.pipe(
      v.optional(v.picklist(['earlier', 'later'])),
      v.description('Искали соседа в эту сторону и не нашли; раньше — за год'),
    ),
  }),
  actions: {
    earlier: {
      label: '« Раньше',
      description: 'Предыдущий день, за который есть итог.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    later: {
      label: 'Позже »',
      description: 'Следующий день, за который есть итог.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    projects: {
      label: 'Выбрать проект',
      description: 'Проекты этого итога: у каждого свой за тот же день.',
      to: (): readonly AnyScreenDef[] => [ReportPartsScreenDef],
    },
    goals: {
      label: 'Выбрать цель',
      description: 'Цели этого итога: у каждой свой за тот же день.',
      to: (): readonly AnyScreenDef[] => [ReportPartsScreenDef],
    },
    current: {
      label: 'Текущие',
      description:
        'Открытые дела вне проектов; только у итога компании, где о них сказано.',
      to: (): readonly AnyScreenDef[] => [CurrentDeedsScreenDef],
    },
    company: {
      label: 'Итог компании',
      description: 'Итог компании за тот же день.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    project: {
      label: 'Итог проекта',
      description: 'Итог проекта, где стоит цель, за тот же день.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    department: {
      label: 'Итог подразделения',
      description: 'Итог подразделения, где стоит цель, за тот же день.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    upper: {
      label: 'На уровень выше',
      description:
        'Итог того, внутри чего стоит это место, за тот же день; проект это или подразделение, неизвестно.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    weeks: {
      label: 'По неделям',
      description: 'Итоги недель: та, в которой этот день, или последняя.',
      to: (): readonly AnyScreenDef[] => [WeekReportsScreenDef],
    },
    times: {
      label: 'Когда собирают',
      description: 'Расписание итогов; только у итогов компании.',
      to: (): readonly AnyScreenDef[] => [SummaryTimesScreenDef],
    },
  },
  examples: {
    project: {
      label: 'День проекта',
      description: 'Одна помеха, возможно, снята; запись опоздала.',
      params: { projectId: ID },
      data: { name: 'Сайт пекарни', summary: SUMMARY, earlier: EARLIER },
    },
    company: {
      label: 'День компании',
      description: 'Людей нет, у помех — где они; помех больше, чем видно.',
      params: { ...EARLIER },
      data: {
        name: 'u7-dev',
        summary: {
          kind: 'words',
          day: '28 декабря',
          text: 'Бот показывает вложенные цели, проект перенесён и сверен.',
          made: 'retold',
          people: [],
          blockers: {
            shown: [
              {
                text: 'нет договора с банком',
                place: 'Сайт пекарни',
                maybeCleared: false,
              },
            ],
            more: 2,
          },
          missed: 0,
        },
        earlier: { ...EARLIER, day: '2026-12-25' },
        later: LATER,
      },
    },
    listed: {
      label: 'Перечень',
      description:
        'Модель не ответила; часть целей выполнило приложение, один человек без имени.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        summary: {
          ...SUMMARY,
          text: 'Сделал расчёт\nПоправил форму',
          made: 'listed',
          people: [{ name: 'Борис' }, { text: 'поправил форму' }],
          blockers: { shown: [], more: 0 },
          goals: { accepted: 1, done: 2, total: 5 },
          missed: 0,
        },
        later: LATER,
      },
    },
    twice: {
      label: 'Второй итог за тот же день',
      description: 'Сменили час; единственная запись — как есть.',
      params: { projectId: ID, ...LATER },
      data: {
        name: 'Сайт пекарни',
        summary: {
          kind: 'words',
          day: '30 декабря',
          span: 'с 18:00 30 декабря до 5:00 31 декабря',
          text: 'Починил корзину.',
          made: 'asIs',
          people: [{ name: 'Борис' }],
          blockers: { shown: [], more: 0 },
          missed: 0,
        },
        earlier: LATER,
      },
    },
    oldest: {
      label: 'Раньше итогов нет',
      description: 'Нажали «Раньше», а за год до этого дня ни одного.',
      params: { projectId: ID, ...LATER, seek: 'earlier' },
      data: {
        name: 'Сайт пекарни',
        summary: {
          kind: 'words',
          day: '30 декабря',
          text: 'Починил корзину.',
          made: 'asIs',
          people: [{ name: 'Борис' }],
          blockers: { shown: [], more: 0 },
          missed: 0,
        },
        end: 'earlier',
      },
    },
    newest: {
      label: 'Позже итогов нет',
      description: 'Нажали «Позже», а до сегодня ни одного.',
      params: { projectId: ID, ...EARLIER, day: '2026-10-28', seek: 'later' },
      data: {
        name: 'Сайт пекарни',
        summary: {
          kind: 'words',
          day: '28 октября',
          text: 'Собрал корзину.',
          made: 'asIs',
          people: [{ name: 'Борис' }],
          blockers: { shown: [], more: 0 },
          missed: 0,
        },
        earlier: { ...EARLIER, day: '2026-10-25' },
        end: 'later',
      },
    },
    first: {
      label: 'Ещё не собирали',
      description: 'Сказано, когда ждать первого.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        empty: { ever: false, next: '5:00 30 декабря' },
      },
    },
    quiet: {
      label: 'Давно не работали',
      description: 'Компания итоги собирает, а здесь за год ни одного.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        empty: { ever: true, next: '5:00 30 декабря' },
      },
    },
    unknownTime: {
      label: 'Когда соберут, не прочитать',
      description: 'Час не ответил, а итогов нет.',
      params: { projectId: ID },
      data: { name: 'Сайт пекарни', empty: { ever: false } },
    },
    silent: {
      label: 'Итоги не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: {},
    },
    goalTasks: {
      label: 'Цель с задачами',
      description: 'Кто закрыл и кто ведёт; поместились не все.',
      params: { projectId: ID },
      data: {
        name: 'Проверка кода',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          due: '15 января',
          deeds: {
            state: { step: 'started', people: [{ name: 'Данияр' }] },
            tasks: {
              done: [
                {
                  text: 'Бот читает пул-реквест',
                  by: 'person',
                  name: 'Данияр',
                },
                { text: 'Позвать на код-ревью', by: 'agent', name: 'Данияр' },
                { text: 'Убрать старый стенд', by: 'agent' },
                { text: 'Проверить ссылки', by: 'app' },
                { text: 'Описать порядок', by: 'person' },
              ],
              moreDone: 1,
              open: [
                { text: 'Работа в паре', by: 'agent' },
                { text: 'Короткая оценка', by: 'person', name: 'Данияр' },
                { text: 'Документы', by: 'nobody' },
                { text: 'Принять цель', by: 'app' },
                { text: 'Репетиция', by: 'person' },
                { text: 'Выпуск' },
              ],
              left: 10,
            },
            blockers: {
              shown: [
                { text: 'ждём утверждения экрана пары', said: '31 декабря' },
              ],
              more: 0,
            },
          },
          missed: 0,
        },
        earlier: EARLIER,
      },
    },
    agentLeft: {
      label: 'Остальное ведёт агент',
      description: 'Задачи не перечислены: все у одного агента.',
      params: { projectId: ID },
      data: {
        name: 'Парная работа',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            state: { step: 'started' },
            tasks: {
              open: [
                { text: 'Работа в паре', by: 'agent' },
                { text: 'Документы', by: 'agent' },
              ],
              left: 2,
            },
          },
          missed: 0,
        },
      },
    },
    agentTopics: {
      label: 'За день ничего не закрыто',
      description: 'Под открытой задачей — темы, что записали за день.',
      params: { projectId: ID },
      data: {
        name: 'Итоги дня и недели',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          due: '15 января',
          deeds: {
            state: { step: 'started' },
            tasks: { open: [{ text: 'Экран дня', by: 'agent' }], left: 1 },
            topics: [
              {
                topic: 'Вид итогов',
                text: 'Договорились о словах состояний.',
                people: [{ name: 'Данияр' }],
              },
            ],
            blockers: {
              shown: [{ text: 'ждём схему ответа', said: '31 декабря' }],
              more: 0,
            },
          },
          missed: 0,
        },
      },
    },
    accepted: {
      label: 'Цель принята',
      description: 'Кто принял и что закрыли в тот же день; срока уже нет.',
      params: { projectId: ID },
      data: {
        name: 'Приёмная',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            state: { step: 'accepted', people: [{ name: 'Ольга' }] },
            tasks: {
              done: [{ text: 'Показать заявку', by: 'person', name: 'Данияр' }],
            },
          },
          missed: 0,
        },
      },
    },
    acceptedEarlier: {
      label: 'Цель принята до этого дня',
      description: 'Её закрыли до этого дня, но записи за него есть.',
      params: { projectId: ID },
      data: {
        name: 'Опрос о делах',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            state: {
              step: 'accepted',
              earlier: true,
              people: [{ name: 'Ольга' }],
            },
            topics: [{ topic: 'Ответы', text: 'Дописали выводы опроса.' }],
          },
          missed: 0,
        },
      },
    },
    goalTopics: {
      label: 'Цель без задач',
      description: 'Темы: последняя запись и чьи они; запись опоздала.',
      params: { projectId: ID },
      data: {
        name: 'Текущие работы до 3 января',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          due: '3 января',
          deeds: {
            state: { step: 'started' },
            topics: [
              {
                topic: 'Имена на общей карте',
                text: 'Решили, что на общей карте проект и бота переименуют.',
                people: [{ name: 'Данияр' }, {}],
              },
              { text: 'Сценарий проверки готов.' },
            ],
            moreTopics: 2,
            blockers: {
              shown: [
                {
                  text: 'проверку цели пока не начали: ждём, когда позовут',
                  said: '31 декабря',
                },
              ],
              more: 1,
            },
          },
          missed: 1,
        },
      },
    },
    yours: {
      label: 'Сдана, принимает читатель',
      description: 'Остальных, кто вправе принять, не называем.',
      params: { projectId: ID },
      data: {
        name: 'Анкеты и отзывы',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            state: {
              step: 'submitted',
              yours: true,
              people: [{ name: 'Ольга' }, { name: 'Данияр' }],
            },
            topics: [{ topic: 'Анкеты', text: 'Отзывы собраны.' }],
          },
          missed: 0,
        },
      },
    },
    submitted: {
      label: 'Сдана, принимает другой',
      description: 'Сказано, кто вправе принять.',
      params: { projectId: ID },
      data: {
        name: 'Анкеты и отзывы',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          due: '15 января',
          deeds: {
            state: {
              step: 'submitted',
              people: [{ name: 'Ольга' }, { name: 'Данияр' }],
            },
          },
          missed: 0,
        },
      },
    },
    nested: {
      label: 'Проект — цель с вложенными',
      description: 'Записанное на него самого — строкой; «Текущих» нет.',
      params: { projectId: ID },
      data: {
        name: 'Разработка бота u7-dev',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          due: '1 февраля',
          goals: { accepted: 5, done: 0, total: 9 },
          deeds: {
            groups: [
              { step: 'submitted', goals: [{ name: 'Опора' }] },
              {
                step: 'accepted',
                goals: [{ name: 'Приёмная' }, { name: 'Мои задачи' }],
              },
              {
                step: 'done',
                goals: [{ name: 'Общая карта' }, { name: 'Отчёт о людях' }],
              },
              {
                step: 'stopped',
                goals: [{ name: 'Бот без сервера' }, { name: 'Старый сайт' }],
              },
              {
                step: 'started',
                goals: [
                  {
                    name: 'Код-ревью и парное программирование',
                    tasks: { done: 3, total: 9, today: 3 },
                    due: '15 января',
                  },
                  {
                    name: 'Текущие работы до 3 января',
                    tasks: { done: 1, total: 1, today: 0 },
                  },
                  {
                    name: 'Карта приложений',
                    brief: 'Ложная стрелка на карте убрана.',
                  },
                  { name: 'Школа в браузере' },
                ],
              },
              {
                step: 'next',
                goals: [{ name: 'Дела деревом' }, { name: 'Мероприятия' }],
              },
              { goals: [{ name: 'Логин GitHub' }] },
              {
                earlier: true,
                goals: [{ name: 'Опрос о делах' }, { name: 'Вход по ссылке' }],
              },
            ],
            moreGoals: 2,
            tasks: {
              apart: true,
              done: [{ text: 'Убрать старый стенд', by: 'agent' }],
              open: [{ text: 'Собрать отзывы', by: 'nobody' }],
              left: 1,
            },
            blockers: {
              shown: [
                {
                  text: 'ждут ответа, отправлять ли изменения',
                  place: 'Текущие работы до 3 января',
                  said: '31 декабря',
                },
                { text: 'нет второго сервера', said: '30 декабря' },
              ],
              more: 0,
            },
            records: {
              count: 20,
              topic: 'Проверки на отдельной копии проекта',
              more: 15,
              apart: true,
            },
          },
          missed: 0,
        },
      },
    },
    ownCompany: {
      label: 'Проект со своей компанией',
      description:
        '«Текущие» — отдельно; цель оттуда среди прочих не повторяется.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          due: '1 февраля',
          deeds: {
            groups: [
              {
                step: 'started',
                goals: [{ name: 'Корзина', due: '15 января' }],
              },
            ],
            current: {
              goals: [
                {
                  step: 'started',
                  name: 'Переезд на новый домен',
                  due: '10 января',
                },
                { name: 'Новая вывеска' },
                { earlier: true, name: 'Фото витрины' },
              ],
              tasks: { done: 2, left: 3 },
              records: {
                count: 20,
                topic: 'Проверки на отдельной копии проекта',
                more: 1,
              },
            },
          },
          missed: 0,
        },
      },
    },
    currentLeft: {
      label: 'В «Текущих» только задачи',
      description: 'Записей не было, за день ничего не закрыли.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: { current: { tasks: { done: 0, left: 3 } } },
          missed: 0,
        },
      },
    },
    unknownStep: {
      label: 'Состояние незнакомое',
      description: 'Цель открывается, состояние не названо.',
      params: { projectId: ID },
      data: {
        name: 'Логин GitHub',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          due: '1 февраля',
          deeds: { topics: [{ topic: 'Логин', text: 'Отложили.' }] },
          missed: 0,
        },
      },
    },
    companyDeeds: {
      label: 'День компании из дел',
      description:
        'Проект со своей компанией, проект-цель, цели прямо в компании, рассказ приложения, пустые; «Текущие» — последними.',
      params: { ...EARLIER },
      data: {
        name: 'u7-dev',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            projects: PROJECTS,
            moreProjects: 2,
            current: {
              goals: [
                {
                  step: 'started',
                  name: 'Новый договор',
                  due: '10 января',
                  blockers: 1,
                },
                { earlier: true, name: 'Фото вывески' },
              ],
              tasks: { done: 1, left: 3 },
              records: { count: 4, more: 0 },
            },
          },
          missed: 0,
        },
        iso: '2026-12-31',
        inside: { kind: 'projects', summaryId: ID },
        earlier: EARLIER,
        later: LATER,
      },
    },
    insideProject: {
      label: 'Проект, открытый из компании',
      description: 'Вниз — к целям, вверх — к компании.',
      params: { projectId: ID, day: '2026-12-31', near: 1798761600000 },
      data: {
        name: 'Разработка бота u7-dev',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            groups: [
              {
                step: 'started',
                goals: [{ name: 'Текущие работы до 3 января' }],
              },
            ],
          },
          missed: 0,
        },
        iso: '2026-12-31',
        inside: { kind: 'goals', summaryId: ID },
        above: { kind: 'company' },
        earlier: EARLIER,
        later: LATER,
      },
    },
    insideGoal: {
      label: 'Цель, внутри которой есть другие',
      description: 'Вниз и вверх — одним рядом, неделя — своим.',
      params: { projectId: ID, day: '2026-12-31', near: 1798761600000 },
      data: {
        name: 'Оплата',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: { groups: [{ step: 'started', goals: [{ name: 'Чеки' }] }] },
          missed: 0,
        },
        iso: '2026-12-31',
        inside: { kind: 'goals', summaryId: ID },
        above: { kind: 'project', projectId: ID },
        earlier: EARLIER,
        later: LATER,
      },
    },
    insideDepartment: {
      label: 'Цель подразделения',
      description: 'Кроме состояния, сказать о целях внутри нечего.',
      params: { projectId: ID, day: '2026-12-31', near: 1798761600000 },
      data: {
        name: 'Набор',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
          },
          missed: 0,
        },
        iso: '2026-12-31',
        inside: { kind: 'goals', summaryId: ID },
        above: { kind: 'department', polisId: ID },
        earlier: EARLIER,
        later: LATER,
      },
    },
    insideUpper: {
      label: 'Проект внутри другого',
      description: 'Проект над ним или подразделение, неизвестно.',
      params: { polisId: ID, day: '2026-12-31', near: 1798761600000 },
      data: {
        name: 'Весенний поток',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: { current: { records: { count: 3, more: 0 } } },
          missed: 0,
        },
        iso: '2026-12-31',
        above: { kind: 'upper', polisId: ID },
        earlier: EARLIER,
      },
    },
    innerProjects: {
      label: 'Проект, внутри которого проекты',
      description:
        'Сперва всё своё, под заголовком — проекты внутри; помехи у них числом.',
      params: { polisId: ID, day: '2026-12-31', near: 1798761600000 },
      data: {
        name: 'Школа',
        summary: {
          kind: 'deeds',
          day: '31 декабря',
          deeds: {
            groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
            blockers: {
              shown: [
                {
                  text: 'нет согласия родителей',
                  place: 'Анкеты',
                  said: '31 декабря',
                },
              ],
              more: 0,
            },
            projects: [
              {
                name: 'Весенний поток',
                groups: [
                  {
                    step: 'submitted',
                    goals: [{ name: 'Расписание' }],
                    total: 1,
                  },
                ],
                steps: [{ step: 'submitted', count: 1 }],
                blockers: 2,
              },
            ],
            current: { records: { count: 3, more: 0 } },
          },
          missed: 0,
        },
        iso: '2026-12-31',
        inside: { kind: 'both', summaryId: ID },
        above: { kind: 'company' },
        earlier: EARLIER,
        later: LATER,
      },
    },
    missing: {
      label: 'За этот день итога нет',
      description: 'Перешли с итога другой ступени; другой день не открыт.',
      params: { projectId: ID, day: '2026-12-31', near: 1798761600000 },
      data: {
        name: 'Сайт пекарни',
        missing: '31 декабря',
        above: { kind: 'company' },
      },
    },
    noData: {
      label: 'Данных нет',
      description: 'Приложение о дне ничего не прислало.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        summary: {
          kind: 'none',
          day: '31 декабря',
          missed: 0,
        },
      },
    },
  },
});
