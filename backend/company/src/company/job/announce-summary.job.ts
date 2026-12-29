import {
  ANNOUNCE_WITHIN_MS,
  AnnounceSummaryJobDef,
  type CompanyModuleDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  ListDaySummariesUcDef,
  ListWeeksUcDef,
} from '@u7-dev/domain/reports/contract';
import { ok, type Timestamp } from 'dmg-core';
import {
  JobFromDef,
  type JobReport,
  type JobRun,
  type Trace,
  type UnitOfWork,
} from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import { companyOf } from '../company-access';

const DAY_MS = 24 * 60 * 60 * 1000;

/** День по UTC: пояс компании до ответа неизвестен, поэтому берём с запасом. */
const dayOf = (at: Timestamp) => new Date(at).toISOString().slice(0, 10);

export class AnnounceSummaryJob extends JobFromDef<
  typeof AnnounceSummaryJobDef,
  CompanyDeps
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(AnnounceSummaryJobDef, deps, module);
  }

  /** Нашей компании раннер не назвал — говорить не о чем. */
  protected async run(job: JobRun): Promise<JobReport> {
    const { companyId } = this.resolve;
    return job.forEach(
      companyId === undefined ? [] : [companyId],
      (polisId, uow) => this.announce(polisId, uow, job.trace),
    );
  }

  /**
   * Отметка — последней: open-polis не ответил — её нет, и в следующий раз
   * попробуем снова. После неё сообщение не повторяется, даже если не дошло.
   *
   * Компанию читаем дважды: сперва — чтобы не спрашивать организаторов зря,
   * потом — прямо перед отметкой: пока polis отвечал, тексты могли править.
   */
  private async announce(polisId: string, uow: UnitOfWork, trace: Trace) {
    const at = this.now();
    const recent = {
      polisId,
      from: dayOf(at - ANNOUNCE_WITHIN_MS - DAY_MS),
      to: dayOf(at + DAY_MS),
    };
    const days = await this.call(
      ListDaySummariesUcDef,
      recent,
      this.caller,
      trace,
    );
    if (!days.ok) return days;
    // Недели — после дней: соберут между чтениями — увидим и не скажем порознь.
    const weeks = await this.call(ListWeeksUcDef, recent, this.caller, trace);
    if (!weeks.ok) return weeks;
    const { companyRepo } = this.resolve;
    const reports = { summaries: days.value.summaries, ...weeks.value };
    const before = await companyOf(companyRepo, polisId, at);
    if (before.reportToAnnounce(reports, at) === undefined) return ok();
    const polis = await this.call(
      GetPolisUcDef,
      { polisId },
      this.caller,
      trace,
    );
    if (!polis.ok) return polis;
    const organizers = polis.value.members.flatMap(
      ({ person, organizerSince }) =>
        organizerSince === undefined ? [] : [person.personId],
    );
    const company = await companyOf(companyRepo, polisId, at);
    const report = company.reportToAnnounce(reports, at);
    if (report === undefined) return ok();
    const announced = company.announce(report, organizers, at);
    if (!announced.ok) return announced;
    uow.register(company, companyRepo);
    return ok();
  }
}
