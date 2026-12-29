import {
  Aggregate,
  AggregateDef,
  type ErrorOf,
  type EventsOf,
  ok,
  type Result,
  type Timestamp,
} from 'dmg-core';
import { CompanyErrors } from './company.errors';
import { CompanyEvents } from './company.events';
import { type CompanyPart, isPage, type PagePart } from './company.parts';
import { CompanyState, type TextRecord } from './company.state';
import {
  type CompanyReports,
  type ReportToAnnounce,
  reportToAnnounce,
} from './report-to-announce';
import { STARTING_INVITATION, STARTING_TEXTS } from './starting-texts.const';

export const CompanyArDef = AggregateDef.define({
  name: 'company',
  label: 'Компания',
  description:
    'Что компания говорит о себе в «Приёмной»: личное руководителя и тексты страниц, — и о каких итогах дня и недели уже сказано организаторам. Появляется с первой правкой или первым итогом; без правок тексты — начальные.',
  state: CompanyState,
  statuses: { active: { label: 'Действует' } },
  transitions: {},
  events: CompanyEvents,
  errors: CompanyErrors,
});

type CompanyEvent = EventsOf<typeof CompanyArDef>;

export type CreateCompany = {
  /** Uuid компании в open-polis: своего у неё нет. */
  readonly uuid: string;
};

const written = (
  authorId: string,
  text: string | undefined,
  previous: string | undefined,
): TextRecord => ({
  authorId,
  ...(text === undefined ? {} : { text }),
  ...(previous === undefined ? {} : { previous }),
});

export class CompanyAr extends Aggregate<typeof CompanyArDef> {
  private constructor(state: CompanyState, events?: readonly CompanyEvent[]) {
    super(CompanyArDef, state, events);
  }

  static create({ uuid }: CreateCompany, at: Timestamp): CompanyAr {
    return new CompanyAr({
      ...CompanyAr.newState(uuid, at),
      texts: {},
      status: 'active',
    });
  }

  static restore(snapshot: CompanyState): CompanyAr {
    return new CompanyAr(snapshot);
  }

  /**
   * Текст части, как его видят люди; нет — пусто. Кто руководит, не узнать
   * (`undefined`) — личное показываем последнее записанное.
   */
  textOf(part: CompanyPart, leaderId: string | undefined): string | undefined {
    if (isPage(part)) return this.pageOf(part);
    if (part === 'invitation' && this.state.texts.invitation === undefined) {
      return STARTING_INVITATION;
    }
    return this.record(part, leaderId)?.text;
  }

  /** Текст страницы: он есть всегда, до правок — начальный. */
  pageOf(part: PagePart): string {
    return this.state.texts[part]?.text ?? STARTING_TEXTS[part];
  }

  /** Есть ли у руководителя прежний текст: правил ли часть он или компания. */
  canRestore(part: CompanyPart, leaderId: string | undefined): boolean {
    return this.record(part, leaderId) !== undefined;
  }

  /** Записывает новый текст без пробелов по краям; тот же самый — `ok` без изменений. */
  edit(
    part: CompanyPart,
    typed: string,
    authorId: string,
    at: Timestamp,
  ): Result<void, never> {
    const text = typed.trim();
    if (text === this.textOf(part, authorId)) return ok();
    // У страницы пустой прежний — начальный текст, у личного — пусто.
    const previous = isPage(part)
      ? this.record(part, authorId)?.text
      : this.textOf(part, authorId);
    return this.change(at, (draft, emit) => {
      draft.texts[part] = written(authorId, text, previous);
      emit(CompanyEvents.textEdited.make(this.ref(part, authorId)));
      return ok();
    });
  }

  /** Меняет местами текст и прежний: повтор возвращает как было. */
  restore(
    part: CompanyPart,
    authorId: string,
    at: Timestamp,
  ): Result<void, ErrorOf<typeof CompanyErrors.NOTHING_TO_RESTORE>> {
    const record = this.record(part, authorId);
    if (record === undefined) return CompanyErrors.NOTHING_TO_RESTORE.err();
    const { text, previous } = record;
    return this.change(at, (draft, emit) => {
      draft.texts[part] = written(authorId, previous, text);
      emit(CompanyEvents.textRestored.make(this.ref(part, authorId)));
      return ok();
    });
  }

  /** О каком итоге пора сказать организаторам; рано, поздно или уже сказали — нет. */
  reportToAnnounce(
    reports: CompanyReports,
    at: Timestamp,
  ): ReportToAnnounce | undefined {
    return reportToAnnounce(reports, this.state, at);
  }

  /** Отмечает итог сказанным; каждому организатору — своё событие, одно и о дне, и о неделе. */
  announce(
    { week, summary }: ReportToAnnounce,
    organizers: readonly string[],
    at: Timestamp,
  ): Result<void, never> {
    const companyId = this.uuid;
    const day = summary && { summaryId: summary.id, day: summary.day };
    return this.change(at, (draft, emit) => {
      if (summary) draft.announcedTo = summary.to;
      if (week) draft.announcedWeek = week.to;
      for (const personId of organizers) {
        const to = { companyId, personId };
        if (week) {
          emit(
            CompanyEvents.weekAnnounced.make({
              ...to,
              from: week.from,
              to: week.to,
              ...(day && { lastDay: day }),
            }),
          );
        } else if (day) {
          emit(CompanyEvents.summaryAnnounced.make({ ...to, ...day }));
        }
      }
      return ok();
    });
  }

  /** Запись части; личное чужого автора — всё равно что нет. */
  private record(
    part: CompanyPart,
    leaderId: string | undefined,
  ): TextRecord | undefined {
    const record = this.state.texts[part];
    if (isPage(part) || leaderId === undefined) return record;
    return record?.authorId === leaderId ? record : undefined;
  }

  private ref(part: CompanyPart, authorId: string) {
    return { companyId: this.uuid, part, authorId };
  }
}
