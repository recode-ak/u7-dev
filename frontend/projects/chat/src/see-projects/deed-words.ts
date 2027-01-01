import { fact } from '@u7-dev/chat-kit';
import { BEFORE_DAY, type Deeds, GOAL_STEPS } from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';

// Слова о цели: одни и те же на её экране, у проекта и у компании.

type Group = NonNullable<Deeds['groups']>[number];
type Goal = Group['goals'][number];
type Current = NonNullable<Deeds['current']>;
type Stand = Pick<Group, 'step' | 'earlier'>;

export const SPAN = 'за день';

const RULES = new Intl.PluralRules('ru');
/** «1 задача», «3 задачи», «6 задач». */
export const counted = (
  count: number,
  one: string,
  few: string,
  many: string,
): string => {
  const form = RULES.select(count);
  return `${count} ${form === 'one' ? one : form === 'few' ? few : many}`;
};

export const capital = (words: string) =>
  words.charAt(0).toUpperCase() + words.slice(1);

/** Счёт задач и срок; нечего сказать — `undefined`. */
export const details = ({
  tasks,
  due,
}: Pick<Goal, 'tasks' | 'due'>): string | undefined => {
  const said = [
    ...(tasks === undefined
      ? []
      : [
          `${counted(tasks.done, 'задача', 'задачи', 'задач')} из ${tasks.total}`,
          ...(tasks.today === 0 ? [] : [`${SPAN} ${tasks.today}`]),
        ]),
    ...(due === undefined ? [] : [`срок ${due}`]),
  ];
  return said.length === 0 ? undefined : said.join(', ');
};

/** «Сделано за день 2, осталось 6»; ноля не говорим. */
const doneAndLeft = (done: number, left: number): string =>
  [
    ...(done > 0 ? [`сделано ${SPAN} ${done}`] : []),
    ...(left > 0 ? [`осталось ${left}`] : []),
  ].join(', ');

/** Её собственные задачи, когда внутри есть другие цели. */
export const ownTasks = ({
  done,
  total,
  today,
}: NonNullable<Goal['tasks']>): string => doneAndLeft(today, total - done);

/** В «Текущих» считаем только то, что без цели: у целей счёт свой. */
export const NO_GOAL_RECORDS = 'Записей о работе без цели';
export const noGoalTasks = (
  text: TextBuilder,
  { done, left }: NonNullable<Current['tasks']>,
) => fact(text, 'Задачи без цели', doneAndLeft(done, left));

/** Состояние одной цели: «в работе», «принята ещё до этого дня». */
export const stepWords = ({ step, earlier }: Stand): string =>
  `${step === undefined ? 'закрыта' : GOAL_STEPS[step].one}${earlier ? ` ещё ${BEFORE_DAY}` : ''}`;

/** Закрытая до этого дня среди других: в скобках и в счёте. */
export const closedBefore = (count = 1): string =>
  `${count === 1 ? 'закрыта' : 'закрыты'} ${BEFORE_DAY}`;

/** Заголовок целей в одном состоянии. */
export const titleOf = ({ step, earlier }: Stand, count: number): string => {
  if (earlier) {
    return `${capital(closedBefore(count))}, но к ${count === 1 ? 'ней' : 'ним'} возвращались`;
  }
  if (step === undefined) return 'Другие цели';
  return capital(GOAL_STEPS[step][count === 1 ? 'one' : 'many']);
};
