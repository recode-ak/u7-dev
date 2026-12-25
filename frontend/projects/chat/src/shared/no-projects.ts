/** Проектов ещё не заводили. */
const NO_PROJECTS =
  'Проектов пока нет: мы только начинаем. Есть задача — может, твой станет первым) Жми «Хочу заказать»: расскажем, с чем приходят и с кем говорить.';

/** То же для сотрудника: заказывать ему не предлагаем. */
const NONE_YET = 'Проектов пока нет: мы только начинаем.';

/** То же для координатора: заводит он сам, заказывать ему ни к чему. */
const START_FIRST = 'Проектов пока нет. Договорились о первом — заводи.';

/** Слова пустой страницы — по тому, кто смотрит. */
export const noProjects = ({
  canStart,
  isMember,
}: {
  readonly canStart: boolean;
  readonly isMember: boolean;
}): string => {
  if (canStart) return START_FIRST;
  return isMember ? NONE_YET : NO_PROJECTS;
};
