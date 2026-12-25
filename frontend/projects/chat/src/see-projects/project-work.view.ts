import { whole } from '@u7-dev/chat-kit';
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
  for (const { topic, phrase, blocker } of work.topics) {
    text.paragraph().bold(topic).line().text(phrase);
    if (blocker !== undefined) text.line().text(`Мешает: ${blocker}`);
  }
  if (work.more > 0) text.paragraph().text(`Ещё тем: ${work.more}.`);
};

/** Не назвавшихся — числом: молча терять человека нельзя. */
const who = ({ people, unnamed }: Work): string | undefined => {
  if (people.length === 0) {
    return unnamed > 0 ? `Работали, человек: ${unnamed}` : undefined;
  }
  const rest = unnamed > 0 ? ` и ещё ${unnamed}` : '';
  return `Работали: ${people.join(', ')}${rest}`;
};

/** Людей и ИИ порознь: сумма ничего не значит. */
const time = (text: TextBuilder, work: Work) => {
  const { human, shared, agents } = work;
  text.paragraph();
  if (human > 0) {
    text.text(`Время людей: ${duration(human)}`);
    if (shared > 0) {
      text.text(`, из них ${duration(shared)} — сразу на два проекта`);
    }
  }
  if (agents > 0) {
    if (human > 0) text.line();
    text.text(
      `ИИ работал сам: ${duration(agents)}. Задачи ему ставят и результат проверяют люди.`,
    );
  }
  const workers = who(work);
  if (workers !== undefined) text.line().text(workers);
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
