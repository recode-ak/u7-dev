import { fact } from '@u7-dev/chat-kit';
import { type Deeds, GOAL_STEPS, type SPANS, type SpanName } from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';

// Слова о цели: одни и те же на её экране, у проекта и у компании.

type Group = NonNullable<Deeds['groups']>[number];
type Goal = Group['goals'][number];
type Project = NonNullable<Deeds['projects']>[number];
type Current = NonNullable<Deeds['current']>;
type Stand = Pick<Group, 'step' | 'earlier'> & { readonly silent?: true };
/** Слова о промежутке: дня или недели. */
export type Span = (typeof SPANS)[SpanName];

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

/** Счёт задач и срок, без них — записи; нечего сказать — `undefined`. */
export const details = (
  { tasks, due, noted }: Pick<Project, 'tasks' | 'due' | 'noted'>,
  { during }: Span,
): string | undefined => {
  const said = [
    ...(tasks === undefined
      ? []
      : [
          `сделано задач ${tasks.done} из ${tasks.total}`,
          ...(tasks.today === 0 ? [] : [`${during} ${tasks.today}`]),
        ]),
    ...(due === undefined ? [] : [`срок ${due}`]),
    ...(noted === undefined ? [] : [`записей ${during} ${noted}`]),
  ];
  return said.length === 0 ? undefined : said.join(', ');
};

/** «Сделано за день 2, осталось 6»; ноля не говорим. */
const doneAndLeft = (done: number, left: number, { during }: Span): string =>
  [
    ...(done > 0 ? [`сделано ${during} ${done}`] : []),
    ...(left > 0 ? [`осталось ${left}`] : []),
  ].join(', ');

/** Её собственные задачи, когда внутри есть другие цели. */
export const ownTasks = (
  { done, total, today }: NonNullable<Goal['tasks']>,
  span: Span,
): string => doneAndLeft(today, total - done, span);

/** В «Текущих» считаем только то, что без цели: у целей счёт свой. */
export const NO_GOAL_RECORDS = 'Записей о работе без цели';
export const noGoalTasks = (
  text: TextBuilder,
  { done, left }: NonNullable<Current['tasks']>,
  span: Span,
) => fact(text, 'Задачи без цели', doneAndLeft(done, left, span));

/** Состояние одной цели: «в работе», «принята ещё до этого дня». */
export const stepWords = ({ step, earlier }: Stand, { before }: Span): string =>
  `${step === undefined ? 'закрыта' : GOAL_STEPS[step].one}${earlier ? ` ещё ${before}` : ''}`;

/** Закрытая до этого промежутка среди других: в скобках и в счёте. */
export const closedBefore = ({ before }: Span, count = 1): string =>
  `${count === 1 ? 'закрыта' : 'закрыты'} ${before}`;

/** Начата и стоит; об этом говорит только неделя. */
export const noRecords = ({ during }: Span): string => `записей ${during} нет`;

/** То же при имени или состоянии: одно — в скобках, после счёта и срока — тире. */
export const silence = (said: string | undefined, span: Span): string =>
  said === undefined ? ` (${noRecords(span)})` : ` — ${noRecords(span)}`;

/** Дела пришли пустыми: и об этом сказать, а не показать пустое. */
export const noDetails = ({ during }: Span): string =>
  `Подробностей ${during} нет.`;

/** Записанное на место, внутри которого есть цели: в пару к его задачам. */
export const HERE_RECORDS = 'Записей прямо здесь';

/** Заголовок целей в одном состоянии. */
export const titleOf = (
  { step, earlier, silent }: Stand,
  count: number,
  span: Span,
): string => {
  if (silent) return capital(noRecords(span));
  if (earlier) {
    return `${capital(closedBefore(span, count))}, но к ${count === 1 ? 'ней' : 'ним'} возвращались`;
  }
  if (step === undefined) return 'Другие цели';
  return capital(GOAL_STEPS[step][count === 1 ? 'one' : 'many']);
};
