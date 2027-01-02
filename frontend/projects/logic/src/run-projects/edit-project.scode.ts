import {
  GetProjectRightsUcDef,
  StartProjectUcDef,
} from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import {
  EditProjectScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectMoreScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type FieldValues,
  type LoadContext,
  type ParamsOf,
  ScreenCode,
} from 'dmg-ui';
import * as v from 'valibot';
import { answered } from '../shared/answered';
import { Calendar } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';

type Screen = typeof EditProjectScreenDef;
type Place = { readonly params: ParamsOf<Screen> };

const { changed, same, dueNamed, closed, projectGone, changeUnknown } =
  EditProjectScreenDef.notes;

const allowed = ({ data }: { readonly data: DataOf<Screen> }) =>
  data.canEdit ? Availability.yes() : Availability.hidden();

/** Что сказать на отказ; любого другого исхода мы не знаем. */
const REFUSED: Readonly<Record<string, () => ReturnType<typeof same.with>>> = {
  [ProjectErrors.NOTHING_CHANGED.code]: () => same.with(),
  [ProjectErrors.REASON_REQUIRED.code]: () => dueNamed.with(),
};

/**
 * Конец правки — с заметкой там, где видно поле, которое меняли; порядок «Дел»
 * цел. Закрытый проект — на карточке: там, чем он кончился.
 */
const finish = {
  done: ({ params }: Place) => ({
    to: ProjectMoreScreenDef.at(params),
    note: changed.with(),
  }),
  caught: (
    { params: { projectId, ...view } }: Place,
    { code }: DomainError,
  ) => {
    const at = { ...view, projectId };
    if (code === ProjectErrors.NOT_FOUND.code) {
      return { to: ProjectListScreenDef.at(view), note: projectGone.with() };
    }
    if (code === ProjectErrors.CLOSED.code) {
      return { to: ProjectCardScreenDef.at(at), note: closed.with() };
    }
    return {
      to: ProjectMoreScreenDef.at(at),
      note: (REFUSED[code] ?? (() => changeUnknown.with()))(),
    };
  },
};

/** Код «Изменить»: одно поле и причина, если её назвали. */
export class EditProjectScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    name: {
      command: ({ params, input }) => ({ ...this.whose(params), ...input }),
      ...finish,
    },
    result: {
      command: ({ params, input }) => ({ ...this.whose(params), ...input }),
      ...finish,
    },
    // Убранное поле мастер не присылает, а open-polis ждёт null.
    customer: {
      command: ({ params, input: { customer = null, reason } }) => ({
        ...this.whose(params),
        customer,
        reason,
      }),
      ...finish,
    },
    firstDue: {
      command: ({ params, input }) => ({ ...this.whose(params), ...input }),
      ...finish,
    },
    dueAgain: {
      command: ({ params, input }) => ({ ...this.whose(params), ...input }),
      ...finish,
    },
    due: {
      command: ({ params, input: { due = null, reason } }) => ({
        ...this.whose(params),
        due,
        reason,
      }),
      ...finish,
    },
    toProject: { done: ({ params }) => ProjectCardScreenDef.at(params) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    name: allowed,
    result: allowed,
    customer: allowed,
    firstDue: (place) =>
      place.data.project?.promised ? Availability.hidden() : allowed(place),
    dueAgain: (place) =>
      place.data.project?.promised && place.data.project.due === undefined
        ? allowed(place)
        : Availability.hidden(),
    due: (place) =>
      place.data.project?.due === undefined
        ? Availability.hidden()
        : allowed(place),
  };

  /**
   * Прежнее значение — сразу в поле: правят его, а не пишут заново. Записанное
   * мимо бота бывает длиннее наших пределов: такое поле пусто, а нынешнее
   * видно на самом экране.
   */
  override defaults(name: string, { project }: DataOf<Screen>): FieldValues {
    if (project === undefined) return {};
    const { name: named, result, customer, due } = project;
    const { entries } = StartProjectUcDef.input;
    const now = [
      { field: 'name', schema: entries.name, value: named },
      { field: 'result', schema: entries.result, value: result },
      { field: 'customer', schema: entries.customer, value: customer },
      { field: 'due', schema: entries.due, value: due },
    ].find(({ field }) => field === name);
    if (now?.value === undefined || !v.is(now.schema, now.value)) return {};
    return { [name]: now.value };
  }

  override async load({
    params: { projectId },
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId: companyId, clock } = this.source;
    const [found, may] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, { companyId, projectId }),
    ]);
    const project = answered(this.source, 'проект', found);
    const rights = answered(this.source, 'права на проекты', may);
    if (project === undefined) return ok({});
    const { state, name, result, customer, due, firstDue } = project;
    return ok({
      ...(rights?.canEdit === undefined ? {} : { canEdit: rights.canEdit }),
      project: {
        open: state === 'open',
        promised: firstDue !== undefined,
        name,
        result,
        ...(customer === undefined ? {} : { customer }),
        ...(due === undefined
          ? {}
          : { due, dueWords: new Calendar(context, clock()).day(due) }),
      },
    });
  }

  private whose({ projectId }: Place['params']) {
    return { companyId: this.source.polisId, projectId };
  }
}
