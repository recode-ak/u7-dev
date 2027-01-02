import { fact } from '@u7-dev/chat-kit';
import {
  GOAL_STEPS,
  type SummaryBlockers,
  WEEK_WORDS,
  type WeekReport,
} from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { capital } from '../shared/capital';
import { cut } from '../shared/cut';
import { blockerText } from './blocker-text';
import { FULL, type Size } from './company-text';
import { deedsText, section } from './deeds-text';

// Неделя из дел под своим заголовком: одно для экрана и для сообщения.

/** Счёт компании: «Принято целей: 4 · ждут приёмки: 7». */
const totals = (
  text: TextBuilder,
  { accepted, submitted }: NonNullable<WeekReport['totals']>,
) => {
  if (accepted !== undefined) fact(text.line(), 'Принято целей', accepted);
  if (submitted === undefined) return;
  const label = GOAL_STEPS.submitted[submitted === 1 ? 'one' : 'many'];
  if (accepted === undefined) fact(text.line(), capital(label), submitted);
  else text.text(` · ${label}: ${submitted}`);
};

const sum = ({ shown, more }: SummaryBlockers) => shown.length + more;

export const weekText = (
  text: TextBuilder,
  report: WeekReport,
  size: Size & { readonly text: number } = { ...FULL, text: FULL.brief },
) => {
  const { deeds = {}, quiet, rowless, blockers, other, due, goals } = report;
  if (report.totals !== undefined) totals(text, report.totals);
  if (quiet) text.line().text(WEEK_WORDS.noRecords);
  if (rowless) text.line().text(WEEK_WORDS.rowless);
  if (report.text !== undefined) {
    text.paragraph().text(cut(report.text, size.text));
  }
  if (sum(blockers) > 0) {
    section(text, 'Мешает', blockers.shown.map(blockerText), blockers.more);
  }
  const said =
    quiet ||
    rowless ||
    sum(blockers) > 0 ||
    [report.totals, report.text, other].some((part) => part !== undefined);
  deedsText(text, deeds, due, { size, span: 'week', goals, said });
  if (other === undefined) return;
  fact(text.paragraph(), WEEK_WORDS.others, other.count);
  // Сами помехи — у проектов и целей: компании хватает числа.
  if (sum(other.blockers) > 0) text.text(`, мешает: ${sum(other.blockers)}`);
};

/** Помехи прошлых недель, о которых в эту молчали: первые `max`, дальше числом. */
export const carriedText = (
  text: TextBuilder,
  carried: SummaryBlockers,
  max: number,
) => {
  const all = sum(carried);
  if (all === 0) return;
  const title = 'Мешает с прошлых недель';
  const shown = carried.shown.slice(0, max);
  if (shown.length === 0) fact(text.paragraph(), title, all);
  else section(text, title, shown.map(blockerText), all - shown.length);
};
