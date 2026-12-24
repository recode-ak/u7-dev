import { whole } from '@u7-dev/chat-kit';
import { ProjectWorkScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { duration } from '../shared/duration';

type Data = DataOf<typeof ProjectWorkScreenDef>;
type Work = NonNullable<Data['work']>;

const SILENT = 'Что сделано, сейчас не открывается, загляни чуть позже.';
const RUNNING = 'Прямо сейчас над проектом работают.';
const NOT_STARTED = 'Работа ещё не начиналась.';
const NO_WORDS = 'Работа была, но что сделано, не записано.';
const WAITING = 'Есть свежая работа, она появится здесь позже.';
const RETOLD =
  'Это короткий пересказ рабочих записей. Что уже принято — на странице проекта.';

const PERIODS = { week: 'за неделю', yesterday: 'за вчера' } as const;
const QUIET = {
  week: 'За неделю работы не было.',
  yesterday: 'Вчера работы не было.',
} as const;

const spent = ({ human, agents }: Work) => human + agents > 0;

/** Почему тем нет: не начинали, не работали или работали молча. */
const nothing = (work: Work, period: Data['period']): string => {
  if (spent(work)) return NO_WORDS;
  if (work.movedAt === undefined) return NOT_STARTED;
  return `${QUIET[period]} Последний раз работали ${work.movedAt}.`;
};

const topics = (text: TextBuilder, work: Work) => {
  for (const { topic, phrase, blocker } of work.topics) {
    text.paragraph().bold(topic).line().text(phrase);
    if (blocker !== undefined) text.line().text(`Мешает: ${blocker}`);
  }
  if (work.more > 0) text.paragraph().text(`Ещё тем: ${work.more}.`);
};

/** Людей и ИИ порознь: сумма ничего не значит. */
const time = (text: TextBuilder, work: Work) => {
  const { human, shared, agents, people } = work;
  text.paragraph().text(`Время людей: ${duration(human)}`);
  if (shared > 0) {
    text.text(`, из них ${duration(shared)} — сразу на два проекта`);
  }
  if (agents > 0) {
    text.line().text(`ИИ работал сам: ${duration(agents)}`);
  }
  if (people.length > 0) text.line().text(`Работали: ${people.join(', ')}`);
};

/** «Что сделано» в беседе. */
export const ProjectWorkView = ScreenPresenter.of(ProjectWorkScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(ProjectWorkScreenDef.label);
    const { period, name, work } = data;
    const text = new TextBuilder();
    if (name !== undefined) text.bold(name).line();
    text.text(`${ProjectWorkScreenDef.label} ${PERIODS[period]}`);
    if (work === undefined) {
      return kit.message(text.paragraph().text(SILENT).build());
    }
    if (work.running) text.paragraph().text(RUNNING);
    if (work.topics.length > 0) topics(text, work);
    else if (spent(work) || !(work.running || work.waiting)) {
      text.paragraph().text(nothing(work, period));
    }
    if (spent(work)) time(text, work);
    if (work.waiting) text.paragraph().text(WAITING);
    if (work.topics.length > 0) text.paragraph().text(RETOLD);
    return whole(kit, text.build());
  },
});
