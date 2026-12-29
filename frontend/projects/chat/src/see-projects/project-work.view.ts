import { fact, whole } from '@u7-dev/chat-kit';
import { ProjectWorkScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { duration } from '../shared/duration';

type Data = DataOf<typeof ProjectWorkScreenDef>;
type Work = NonNullable<Data['work']>;

const SILENT = 'Работы сейчас не открываются, загляни чуть позже.';
const RUNNING = 'Прямо сейчас над проектом работают.';
/** Не «не начиналась»: работать могли, а записи ещё не вели. */
const NO_RECORDS = 'Записей о работе пока нет.';
/** Слова записи стоят в дне, где она кончилась: у вчера их может не быть. */
const NO_WORDS = {
  week: 'Работа была, но что сделано, не записано.',
  yesterday:
    'Вчера работали, но записей за этот день нет. Загляни в «За неделю».',
  days: 'Работа была, но что сделано, не записано.',
} as const;
const WAITING = {
  week: 'Есть свежая работа, она появится здесь позже.',
  yesterday: 'Есть свежая работа, она появится в «За неделю».',
  days: 'Есть свежая работа, она появится здесь позже.',
} as const;
const RETOLD =
  'Это короткий пересказ рабочих записей. Что уже принято — на странице проекта.';

const CHECKED = 'Задачи ему ставят и результат проверяют люди.';

const PERIODS = {
  week: 'за неделю',
  yesterday: 'за вчера',
  days: 'за дни',
} as const;
const QUIET = {
  week: 'За неделю работы не было.',
  yesterday: 'Вчера работы не было.',
  days: 'В эти дни работы не было.',
} as const;

const spent = ({ human, agents }: Work) => human + agents > 0;

/** Почему тем нет: записей нет вовсе, не работали или работали молча. */
const nothing = (work: Work, period: Data['period']): string => {
  if (spent(work)) return NO_WORDS[period];
  if (work.running || work.waiting) return QUIET[period];
  if (work.movedAt === undefined) return NO_RECORDS;
  return `${QUIET[period]} Последний раз работали ${work.movedAt}.`;
};

const topics = (text: TextBuilder, work: Work) => {
  for (const { topic, goal, phrase, blocker } of work.topics) {
    text.paragraph().bold(topic);
    // Тему часто зовут как саму цель: повторяем имя, только если есть тёзка.
    const hasTwin = work.topics.filter((one) => one.topic === topic).length > 1;
    if (goal !== undefined && (goal !== topic || hasTwin)) {
      text.text(` (цель «${goal}»)`);
    }
    text.line().text(phrase);
    if (blocker !== undefined) fact(text.line(), 'Мешает', blocker);
  }
  if (work.more > 0) fact(text.paragraph(), 'Ещё тем', `${work.more}.`);
};

/** Не назвавшихся — числом: молча терять человека нельзя. */
const who = (text: TextBuilder, { people, unnamed }: Work) => {
  if (people.length === 0) {
    if (unnamed > 0) fact(text.line(), 'Работали, человек', unnamed);
    return;
  }
  const rest = unnamed > 0 ? ` и ещё ${unnamed}` : '';
  fact(text.line(), 'Работали', `${people.join(', ')}${rest}`);
};

/** Людей и ИИ порознь: сумма ничего не значит. */
const time = (text: TextBuilder, work: Work) => {
  const { human, shared, agents } = work;
  text.paragraph();
  if (human > 0) {
    fact(text, 'Время людей', duration(human));
    if (shared > 0) {
      text.text(`, из них ${duration(shared)} — сразу на два проекта`);
    }
  }
  if (agents > 0) {
    if (human > 0) text.line();
    fact(text, 'ИИ работал сам', `${duration(agents)}. ${CHECKED}`);
  }
  who(text, work);
};

/** «Работы по датам» в беседе. */
export const ProjectWorkView = ScreenPresenter.of(ProjectWorkScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(ProjectWorkScreenDef.label);
    const { period, span, name, work } = data;
    const { options } = ViewRows.of(kit.options).join('period', [
      'yesterday',
      'week',
      'days',
    ]);
    const text = new TextBuilder();
    if (name !== undefined) text.bold(name).line();
    text.text(`Работы ${PERIODS[period]}`);
    if (span !== undefined) text.text(`: ${span}`);
    if (work === undefined) {
      return kit.message(text.paragraph().text(SILENT).build(), options);
    }
    if (work.running) text.paragraph().text(RUNNING);
    if (work.topics.length > 0) topics(text, work);
    else if (
      spent(work) ||
      period === 'yesterday' ||
      !(work.running || work.waiting)
    ) {
      text.paragraph().text(nothing(work, period));
    }
    if (spent(work)) time(text, work);
    if (work.waiting) text.paragraph().text(WAITING[period]);
    if (work.topics.length > 0) text.paragraph().text(RETOLD);
    return whole(kit, text.build(), options);
  },
});
