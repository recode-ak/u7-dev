import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import {
  ProjectListScreenDef,
  StageCardScreenDef,
  StageListScreenDef,
  StageOptionsScreenDef,
  USUAL_WORDS,
} from '@u7-dev/ui';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type FieldChoices,
  type FieldValues,
  type LoadContext,
  type ParamsOf,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import { Calendar } from './calendar';
import type { ProjectsSource } from './projects-source.types';
import { stagesInOrder } from './stages-in-order';
import { asksWhoChecked, WHO_CHECKED } from './who-checked.const';

type Screen = typeof StageCardScreenDef;
type Data = DataOf<Screen>;
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };
type Stage = OutputOf<typeof GetProjectUcDef>['stages'][number];

const {
  accepted,
  returned,
  projectClosed,
  projectGone,
  decided,
  noCustomer,
  acceptorNamed,
  decisionUnknown,
} = StageCardScreenDef.notes;

/** Стадия с тем же порядком и видимостью; без номера — первая. */
const to = ({ stage: _, ...place }: Params, stage: number | undefined) =>
  StageCardScreenDef.at(stage === undefined ? place : { ...place, stage });

const REFUSED: Record<string, () => ReturnType<typeof decided.with>> = {
  [ProjectErrors.CLOSED.code]: () => projectClosed.with(),
  [ProjectErrors.STAGE_NOT_FOUND.code]: () => decided.with(),
  [ProjectErrors.STAGE_WRONG_STATE.code]: () => decided.with(),
  [ProjectErrors.CUSTOMER_ABSENT.code]: () => noCustomer.with(),
  [ProjectErrors.ACCEPTOR_DECIDES.code]: () => acceptorNamed.with(),
};

/** Не вышло — та же стадия: видно, что с ней сейчас; проекта у нас нет — список. */
const caught = ({ params, data }: Place, { code }: DomainError) =>
  code === ProjectErrors.NOT_FOUND.code
    ? { to: ProjectListScreenDef.at({}), note: projectGone.with() }
    : {
        to: to(params, data.stage?.stage),
        note: (REFUSED[code] ?? (() => decisionUnknown.with()))(),
      };

/** Решили — следующая, что ждёт приёмки; нет такой — эта же. */
const after = ({ params, data }: Place) =>
  to(params, data.waiting ?? data.stage?.stage);

const acceptDone = (place: Place) => ({
  to: after(place),
  note: accepted.with({ name: place.data.stage?.name ?? '' }),
});

const shownIf =
  (seen: (data: Data) => boolean) =>
  ({ data }: { readonly data: Data }) =>
    seen(data) ? Availability.yes() : Availability.hidden();

const decidable = ({ open, canAccept, stage }: Data) =>
  open && canAccept && stage?.state === 'submitted';

const card = (stage: Stage, calendar: Calendar): Data['stage'] => {
  const { due, submission, returned: back, acceptance } = stage;
  return {
    stage: stage.stage,
    name: stage.name,
    state: stage.state,
    result: stage.result,
    check: stage.check,
    ...(due === undefined ? {} : { due: calendar.day(due) }),
    ...(submission === undefined
      ? {}
      : { ready: submission.ready.text, where: submission.where.text }),
    ...(back === undefined ? {} : { remark: back.words.text }),
    ...(acceptance === undefined ? {} : { words: acceptance.words.text }),
    ...(acceptance?.customer === undefined
      ? {}
      : { acceptedFor: acceptance.customer }),
  };
};

/** Код карточки стадии: сама стадия, соседи по порядку и решение о ней. */
export class StageCardScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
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
        note: returned.with({ name: place.data.stage?.name ?? '' }),
      }),
      caught,
    },
    previous: { done: ({ params, data }) => to(params, data.previous) },
    next: { done: ({ params, data }) => to(params, data.next) },
    list: {
      done: ({ params: { stage: _, ...place } }) =>
        StageListScreenDef.at(place),
    },
    options: {
      done: ({ params, data: { stage } }) =>
        StageOptionsScreenDef.at(
          stage === undefined ? params : { ...params, stage: stage.stage },
        ),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    accept: shownIf((data) => decidable(data) && !data.ordered),
    acceptOrdered: shownIf((data) => decidable(data) && data.ordered),
    giveBack: shownIf(decidable),
    previous: shownIf(({ previous }) => previous !== undefined),
    next: shownIf(({ next }) => next !== undefined),
    list: shownIf(({ total = 0 }) => total > 0),
    options: shownIf(({ total = 0 }) => total > 0),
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
  }: LoadContext<Screen>): Promise<Result<Data, DomainError>> {
    const { projectId } = params;
    const { polisId: companyId, clock } = this.source;
    const [found, may] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, { companyId, projectId }),
    ]);
    const project = answered(this.source, 'проект', found);
    const rights = answered(this.source, 'права на проекты', may);
    if (project === undefined) {
      return ok({ open: false, canAccept: false, ordered: false });
    }
    const { stages, state } = project;
    const all = stagesInOrder(stages, params.order);
    const turned = all.filter(
      (one) => params.accepted === true || one.state !== 'accepted',
    );
    // Номер из адреса могли убрать из плана — тогда первая.
    const shown =
      stages.find(({ stage }) => stage === params.stage) ?? turned[0];
    // Скрытой в листании нет: от неё — к первой.
    const index = turned.findIndex(({ stage }) => stage === shown?.stage);
    const previous = turned[index - 1]?.stage;
    const next = turned[index + 1]?.stage;
    const waiting = all.find(
      (one) => one.state === 'submitted' && one.stage !== shown?.stage,
    )?.stage;
    return ok({
      open: state === 'open',
      canAccept: rights?.canAccept ?? false,
      ordered: asksWhoChecked(project),
      total: stages.length,
      ...(shown === undefined
        ? {}
        : { stage: card(shown, new Calendar(context, clock())) }),
      ...(previous === undefined ? {} : { previous }),
      ...(next === undefined ? {} : { next }),
      ...(waiting === undefined ? {} : { waiting }),
    });
  }

  /** О какой стадии решают: та, что человек видел. */
  private whose({ projectId }: Params, { stage }: Data) {
    return {
      companyId: this.source.polisId,
      projectId,
      stage: stage?.stage ?? 0,
    };
  }
}
