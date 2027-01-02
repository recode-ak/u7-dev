import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  ListNestedGoalsUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  ClosedDeedsScreenDef,
  GoalCardScreenDef,
  ProjectCardScreenDef,
  ProjectHistoryScreenDef,
  ProjectListScreenDef,
  TaskCardScreenDef,
  USUAL_WORDS,
} from '@u7-dev/ui';
import { CoreErrors, type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type AvailabilityFns,
  type DataOf,
  type FieldChoices,
  type FieldValues,
  type LoadContext,
  type ParamsOf,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import { byAgent } from './by-agent';
import { Calendar } from './calendar';
import { closedButton } from './closed-deeds';
import { aboveIsGoal, aboveIsProject, aboveOf, readTop } from './deed-above';
import { deedPath } from './deed-path';
import { DeedTree } from './deed-tree';
import type { NestedGoal } from './goal.types';
import { waits, waitsFor } from './goal-words';
import { goalsInOrder } from './goals-in-order';
import type { ProjectsSource } from './projects-source.types';
import { carried, projectsView } from './projects-view';
import { readInside } from './read-inside';
import { shownIf } from './shown-if';
import { asksWhoChecked, WHO_CHECKED } from './who-checked.const';

type Screen = typeof GoalCardScreenDef;
type Data = DataOf<Screen>;
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };

const {
  accepted,
  returned,
  goalClosed,
  projectGone,
  decided,
  insideOpen,
  noCustomer,
  acceptorNamed,
  notYours,
  decisionUnknown,
} = GoalCardScreenDef.notes;

/** Настройки списка без самой цели и её страницы. */
const listOf = ({ projectId, page, ...place }: Params) => place;

/** Цель рядом, с теми же настройками; без номера — первая. */
const to = (params: Params, projectId?: string) =>
  GoalCardScreenDef.at(
    projectId === undefined ? listOf(params) : { ...listOf(params), projectId },
  );

/** Проект или цель из «Текущих»: их открывает одна карточка. */
const topOf = ({ params, data: { above } }: Place) =>
  ProjectCardScreenDef.at({
    ...projectsView(params),
    projectId: above?.projectId ?? params.goalId,
  });

const REFUSED: Record<string, () => ReturnType<typeof decided.with>> = {
  [ProjectErrors.CLOSED.code]: () => goalClosed.with(),
  [ProjectErrors.NOT_NESTED.code]: () => decided.with(),
  [ProjectErrors.GOAL_WRONG_STATE.code]: () => decided.with(),
  [ProjectErrors.INSIDE_OPEN.code]: () => insideOpen.with(),
  [ProjectErrors.CUSTOMER_ABSENT.code]: () => noCustomer.with(),
  [ProjectErrors.ACCEPTOR_DECIDES.code]: () => acceptorNamed.with(),
  [CoreErrors.ACCESS_DENIED.code]: () => notYours.with(),
};

/** Не вышло — та же цель: видно, что с ней сейчас; проекта у нас нет — список. */
const caught = ({ params, data }: Place, { code }: DomainError) =>
  code === ProjectErrors.NOT_FOUND.code
    ? {
        to: ProjectListScreenDef.at(projectsView(params)),
        note: projectGone.with(),
      }
    : {
        to: to(params, data.goal?.projectId),
        note: (REFUSED[code] ?? (() => decisionUnknown.with()))(),
      };

/** Решили — следующая, что ждёт приёмки; нет такой — эта же. */
const after = ({ params, data }: Place) =>
  to(params, data.waiting ?? data.goal?.projectId);

const acceptDone = (place: Place) => ({
  to: after(place),
  note: accepted.with({ name: place.data.goal?.name ?? '' }),
});

const decidable = ({ canAccept, goal }: Data) => canAccept && waits(goal);

const card = (goal: NestedGoal, calendar: Calendar) => {
  const { projectId, name, state, step, result, managerLeft } = goal;
  const { check, due, manager, submission, returned: back } = goal;
  const { acceptance, closed } = goal;
  return {
    projectId,
    name,
    state,
    step,
    result,
    ...(check === undefined ? {} : { check }),
    ...(due === undefined ? {} : { due: calendar.day(due) }),
    ...(manager.name === undefined ? {} : { manager: manager.name }),
    managerLeft,
    // Вернули — прежняя сдача уже не в счёт: она в истории.
    ...(submission === undefined || step === 'started'
      ? {}
      : {
          ready: submission.ready.text,
          where: submission.where.text,
          ...byAgent(submission),
        }),
    ...(back === undefined ? {} : { remark: back.words.text }),
    ...(acceptance === undefined ? {} : { words: acceptance.words.text }),
    ...(step !== 'done' || closed?.words === undefined
      ? {}
      : { outcome: closed.words.text }),
    ...(acceptance?.customer === undefined
      ? {}
      : { acceptedFor: acceptance.customer }),
    ...(state !== 'stopped' || closed?.reason === undefined
      ? {}
      : { reason: closed.reason.text }),
  };
};

/** Код карточки цели: сама цель, дерево дел внутри и решение о ней. */
export class GoalCardScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    accept: {
      command: ({ params, data, input: { words } }) => ({
        ...this.whose(params, data),
        words,
        basis: 'own',
      }),
      done: acceptDone,
      caught,
    },
    acceptOrdered: {
      command: ({ params, data, input: { words, basis } }) => ({
        ...this.whose(params, data),
        words,
        basis,
      }),
      done: acceptDone,
      caught,
    },
    giveBack: {
      command: ({ params, data, input: { words } }) => ({
        ...this.whose(params, data),
        words,
      }),
      done: (place) => ({
        to: after(place),
        note: returned.with({ name: place.data.goal?.name ?? '' }),
      }),
      caught,
    },
    open: {
      done: ({ params, data: { deeds }, input: { id } }) => {
        const goalId = deeds?.find((deed) => deed.id === id)?.goalId;
        // Вложенная — с теми же «Опциями» целей, задаче они ни к чему.
        return goalId === undefined
          ? TaskCardScreenDef.at({
              ...carried(projectsView(params)),
              taskId: id,
            })
          : to({ ...params, goalId }, id);
      },
    },
    first: { done: (place) => this.turn(place, 1) },
    more: { done: (place) => this.turn(place, (place.data.page ?? 1) + 1) },
    toGoal: {
      done: (place) => {
        const { params, data } = place;
        const { goalId, projectId } = data.above ?? {};
        return goalId === undefined
          ? topOf(place)
          : to({ ...params, goalId }, projectId);
      },
    },
    toProject: { done: topOf },
    all: {
      done: ({ params }) => ProjectListScreenDef.at(projectsView(params)),
    },
    closed: {
      done: ({ params, data: { goal } }) =>
        ClosedDeedsScreenDef.at({
          ...carried(projectsView(params)),
          goalId: params.goalId,
          projectId: goal?.projectId ?? params.goalId,
        }),
    },
    history: {
      done: ({ params: { goalId }, data: { goal } }) =>
        ProjectHistoryScreenDef.at({ projectId: goal?.projectId ?? goalId }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    accept: shownIf((data) => decidable(data) && !data.ordered),
    acceptOrdered: shownIf((data) => decidable(data) && data.ordered),
    giveBack: shownIf(decidable),
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    toGoal: shownIf(aboveIsGoal),
    toProject: shownIf(aboveIsProject),
    closed: shownIf(({ hasClosed }) => hasClosed === true),
    history: shownIf(({ goal }) => goal !== undefined),
  };

  override choices(name: string): FieldChoices {
    if (name !== 'acceptOrdered') return {};
    return { basis: WHO_CHECKED };
  }

  /** Обычные слова назвала подсказка: можно идти дальше, не печатая. */
  override defaults(name: string): FieldValues {
    return name === 'accept' || name === 'acceptOrdered'
      ? { words: USUAL_WORDS }
      : {};
  }

  override async load({
    params,
    read,
    context,
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const { goalId } = params;
    const { polisId: companyId, clock } = this.source;
    const reader = context.subject?.uuid;
    const goals = answered(
      this.source,
      'цели',
      await read(ListNestedGoalsUcDef, { goalId }),
    );
    if (goals === undefined) return ok({ canAccept: false, ordered: false });
    const all = goalsInOrder(goals, params.order);
    const open = all.filter(({ state }) => state === 'open');
    // Открытых нет — первая из закрытых: пустая карточка соврала бы.
    const [first] = params.closed || open.length === 0 ? all : open;
    // Цели из адреса может уже не быть здесь — тогда первая.
    const shown =
      goals.find(({ projectId }) => projectId === params.projectId) ?? first;
    if (shown === undefined) {
      return ok({ canAccept: false, ordered: false, total: 0 });
    }
    const { projectId } = shown;
    const [rights, inside, top] = await Promise.all([
      // Право спрашиваем, только когда есть о чём решать.
      waits(shown)
        ? read(GetProjectRightsUcDef, { companyId, projectId })
        : undefined,
      readInside(this.source, read),
      readTop(this.source, read, shown.within),
    ]);
    const tree = new DeedTree(inside, reader);
    const canAccept =
      rights !== undefined &&
      answered(this.source, 'права на цель', rights)?.canAccept === true;
    const waiting = all.find((one) => waits(one) && one !== shown)?.projectId;
    const calendar = new Calendar(context, clock());
    return ok({
      canAccept,
      ordered: asksWhoChecked(shown),
      total: goals.length,
      goal: {
        ...card(shown, calendar),
        ...(waitsFor(shown, reader) ? { yours: true as const } : {}),
      },
      path: deedPath(shown.within, top),
      ...aboveOf(shown.within, top),
      ...tree.page(tree.inside(projectId), params.page),
      ...tree.missing,
      ...closedButton(inside, projectId, calendar, tree),
      ...(waiting === undefined ? {} : { waiting }),
    });
  }

  /** Та же цель, другая страница дел внутри. */
  private turn({ params, data: { goal } }: Place, page: number) {
    return GoalCardScreenDef.at({
      ...params,
      ...(goal === undefined ? {} : { projectId: goal.projectId }),
      page,
    });
  }

  /** О какой цели решают: та, что человек видел. */
  private whose({ goalId }: Params, { goal }: Data) {
    return {
      companyId: this.source.polisId,
      projectId: goal?.projectId ?? goalId,
    };
  }
}
