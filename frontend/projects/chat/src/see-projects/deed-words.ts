import { type Deeds, GOAL_STEPS } from '@u7-dev/ui';

// Слова о цели: одни и те же на её экране, у проекта и у компании.

type Group = NonNullable<Deeds['groups']>[number];
type Goal = Group['goals'][number];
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

/** Состояние одной цели: «в работе», «принята раньше». */
export const stepWords = ({ step, earlier }: Stand): string =>
  `${step === undefined ? 'закрыта' : GOAL_STEPS[step].one}${earlier ? ' раньше' : ''}`;

/** Заголовок целей в одном состоянии. */
export const titleOf = ({ step, earlier }: Stand, count: number): string => {
  const form = count === 1 ? 'one' : 'many';
  if (earlier) {
    return `${form === 'one' ? 'Закрыта' : 'Закрыты'} раньше, есть записи`;
  }
  return step === undefined ? 'Другие цели' : capital(GOAL_STEPS[step][form]);
};
