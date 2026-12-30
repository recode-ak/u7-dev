import type { GetHistoryUcDef } from '@u7-dev/domain/history/contract';
import type { ProjectHistoryScreenDef } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';
import type { DataOf } from 'dmg-ui';
import type { Calendar } from '../shared/calendar';

type Records = Extract<
  OutputOf<typeof GetHistoryUcDef>,
  { object: 'project' }
>['records'];
type HistoryRecord = Records[number];
type Corrected = Extract<HistoryRecord, { kind: 'wordsCorrected' }>;
type Completed = Extract<HistoryRecord, { kind: 'completed' }>;
type Moved = Extract<HistoryRecord, { kind: 'changed' | 'ownPolisGiven' }>;
type Entry = NonNullable<
  DataOf<typeof ProjectHistoryScreenDef>['entries']
>[number];
type Change = Entry['changes'][number];
type Field = Change['field'];
type Said = Entry['said'][number];
/** `null` — сняли или не было. */
type Value = string | null | undefined;

const change = (field: Field, now: Value, was: Value): Change => ({
  field,
  ...(now == null ? {} : { now }),
  ...(was == null ? {} : { was }),
});

const said = (as: Said['as'], words: { readonly text: string }): Said => ({
  as,
  text: words.text,
});

/** Слова приёмки и, если приняли с чужих слов, — чьих. */
const accepted = (
  words: { readonly text: string },
  customer: string | undefined,
): Said[] => [
  said('words', words),
  ...(customer === undefined ? [] : [said('customer', { text: customer })]),
];

/**
 * Имя стадии в каждой записи о ней — каким оно было в тот день: у
 * переименования — прежнее.
 */
const partNames = (records: Records): ReadonlyMap<number, string> => {
  const now = new Map<number, string>();
  const named = new Map<number, string>();
  for (const record of records) {
    if (!('stage' in record)) continue;
    const { no, kind, stage } = record;
    if (kind === 'stageAdded') now.set(stage, record.name);
    named.set(no, now.get(stage) ?? `№ ${stage}`);
    if (kind === 'stageChanged' && record.name !== undefined) {
      now.set(stage, record.name);
    }
  }
  return named;
};

/** Общее имя вида говорит о проекте; у вложенной цели — свои слова. */
const goalKind = (record: HistoryRecord): Entry['kind'] => {
  switch (record.kind) {
    case 'created':
      return 'goalAdded';
    case 'completed':
      return record.acceptance === undefined ? 'goalDone' : 'goalAccepted';
    case 'stopped':
      return 'goalStopped';
    default:
      return record.kind;
  }
};

/** Записи open-polis → строки «Истории»: имена стадий и дни словами. */
export class HistoryEntries {
  private readonly parts: ReadonlyMap<number, string>;
  private readonly nested: boolean;

  constructor(
    private readonly records: Records,
    private readonly calendar: Calendar,
  ) {
    this.parts = partNames(records);
    this.nested = records.some(
      (one) => one.kind === 'created' && one.goal !== undefined,
    );
  }

  /** От новых к старым. */
  newestFirst(): Entry[] {
    return this.records.map((record) => this.entry(record)).reverse();
  }

  private entry(record: HistoryRecord): Entry {
    const { at, by, app, agent } = record;
    // Записал человек — `by`, приложение само — `app`, его имя.
    const who = by === undefined ? app : by.name;
    const source = this.source(record);
    const part = this.parts.get(source.no);
    return {
      kind: this.nested ? goalKind(record) : record.kind,
      day: this.calendar.at(at),
      ...(who === undefined ? {} : { who }),
      ...(agent && { agent }),
      ...(part === undefined ? {} : { part }),
      ...(source === record ? {} : { corrected: this.calendar.at(source.at) }),
      changes: this.changes(record),
      said: this.said(record),
    };
  }

  /** О какой записи речь: у исправления — та, чьи слова исправили. */
  private source(record: HistoryRecord): HistoryRecord {
    if (record.kind !== 'wordsCorrected') return record;
    return this.records.find(({ no }) => no === record.record) ?? record;
  }

  /** Поля нет — его не меняли; `null` — сняли. */
  private changes(record: HistoryRecord): Change[] {
    switch (record.kind) {
      case 'changed': {
        const { name, result, check, customer, due, polis, was } = record;
        return [
          ...(name === undefined ? [] : [change('name', name, was.name)]),
          ...(result === undefined
            ? []
            : [change('result', result, was.result)]),
          ...(check === undefined ? [] : [change('check', check, was.check)]),
          ...(customer === undefined
            ? []
            : [change('customer', customer, was.customer)]),
          ...(due === undefined ? [] : [this.due(due, was.due)]),
          // Проект передали другому полису.
          ...(polis === undefined
            ? []
            : [change('polis', polis.name, was.polis?.name)]),
          ...this.dismissed(record),
        ];
      }
      case 'managerAssigned':
        return [
          change('manager', record.manager.name, record.was.manager.name),
        ];
      case 'ownPolisGiven':
        return [
          change('manager', record.manager.name, record.was.manager.name),
          ...this.dismissed(record),
        ];
      case 'acceptorAssigned':
        return [
          change('acceptor', record.acceptor?.name, record.was.acceptor?.name),
        ];
      case 'stageChanged': {
        const { was } = record;
        return (['name', 'result', 'check'] as const).flatMap((field) =>
          record[field] === undefined
            ? []
            : [change(field, record[field], was[field])],
        );
      }
      case 'stageDueMoved':
        return [this.due(record.due, record.was.due)];
      case 'wordsCorrected':
        return [change(this.words(record), record.text, record.was.text)];
      default:
        return [];
    }
  }

  /** Проект сменил полис — принимающего, которого там нет, сняли. */
  private dismissed({
    acceptor,
    was,
  }: Pick<Moved, 'acceptor' | 'was'>): Change[] {
    return acceptor === undefined
      ? []
      : [change('acceptor', undefined, was.acceptor?.name)];
  }

  /** `words` у open-polis — слова приёмки, что доделать и чем кончилось. */
  private words(record: Corrected): Field {
    const source = this.source(record);
    const { kind } = source;
    if (kind === 'completed' && this.unaccepted(source)) return 'outcome';
    return kind === 'stageReturned' || kind === 'goalReturned'
      ? 'remark'
      : record.field;
  }

  /** Закрыли без приёмки: приложение само или цель внутри проекта. */
  private unaccepted({ acceptance, by }: Completed): boolean {
    return acceptance === undefined && (by === undefined || this.nested);
  }

  private due(now: Value, was: Value): Change {
    const words = (day: Value) => (day == null ? day : this.calendar.day(day));
    return change('due', words(now), words(was));
  }

  private said(record: HistoryRecord): Said[] {
    switch (record.kind) {
      case 'stageSubmitted':
      case 'goalSubmitted':
        return [said('ready', record.ready), said('where', record.where)];
      case 'stageReturned':
      case 'goalReturned':
        return [said('remark', record.words)];
      case 'stageAccepted': {
        const { words, customer } = record;
        return accepted(words, customer);
      }
      case 'completed': {
        const { words, acceptance } = record;
        if (words === undefined) return [];
        return this.unaccepted(record)
          ? [said('outcome', words)]
          : accepted(words, acceptance?.customer);
      }
      default:
        // Причины нет — её не назвали: молчим.
        return 'reason' in record && record.reason !== undefined
          ? [said('reason', record.reason)]
          : [];
    }
  }
}
