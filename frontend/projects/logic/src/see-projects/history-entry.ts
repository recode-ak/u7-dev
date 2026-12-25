import type {
  GetProjectHistoryUcDef,
  GetProjectUcDef,
} from '@u7-dev/domain/projects/contract';
import type { ProjectHistoryScreenDef } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';
import type { DataOf } from 'dmg-ui';
import type { Calendar } from '../shared/calendar';

type Records = OutputOf<typeof GetProjectHistoryUcDef>['records'];
type HistoryRecord = Records[number];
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

/** Записи open-polis → строки «Истории»: имена частей и дни словами. */
export class HistoryEntries {
  private readonly parts: ReadonlyMap<number, string>;

  constructor(
    { stages, dropped }: OutputOf<typeof GetProjectUcDef>,
    private readonly records: Records,
    private readonly calendar: Calendar,
  ) {
    this.parts = new Map(
      [...stages, ...dropped].map(({ stage, name }) => [stage, name]),
    );
  }

  /** От новых к старым. */
  newestFirst(): Entry[] {
    return this.records.map((record) => this.entry(record)).reverse();
  }

  private entry(record: HistoryRecord): Entry {
    const { kind, at, by } = record;
    const about = this.about(record);
    return {
      kind,
      day: this.calendar.at(at),
      ...(by.name === undefined ? {} : { who: by.name }),
      ...(about === undefined ? {} : { about }),
      changes: this.changes(record),
      said: this.said(record),
    };
  }

  private about(record: HistoryRecord): string | undefined {
    if ('stage' in record) {
      return this.parts.get(record.stage) ?? `№ ${record.stage}`;
    }
    if (record.kind !== 'wordsCorrected') return undefined;
    const corrected = this.records.find(({ no }) => no === record.record);
    return corrected && this.calendar.at(corrected.at);
  }

  /** Поля нет — его не меняли; `null` — сняли. */
  private changes(record: HistoryRecord): Change[] {
    switch (record.kind) {
      case 'changed': {
        const { name, result, customer, due, was } = record;
        return [
          ...(name === undefined ? [] : [change('name', name, was.name)]),
          ...(result === undefined
            ? []
            : [change('result', result, was.result)]),
          ...(customer === undefined
            ? []
            : [change('customer', customer, was.customer)]),
          ...(due === undefined ? [] : [this.due(due, was.due)]),
        ];
      }
      case 'managerAssigned':
        return [
          change('manager', record.manager.name, record.was.manager.name),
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
        return [change('words', record.text, record.was.text)];
      default:
        return [];
    }
  }

  private due(now: Value, was: Value): Change {
    const words = (day: Value) => (day == null ? day : this.calendar.day(day));
    return change('due', words(now), words(was));
  }

  private said(record: HistoryRecord): Said[] {
    switch (record.kind) {
      case 'stageSubmitted':
        return [said('ready', record.ready), said('where', record.where)];
      case 'stageReturned':
        return [said('remark', record.words)];
      case 'stageAccepted': {
        const { words, customer } = record;
        return [
          said('words', words),
          ...(customer === undefined
            ? []
            : [said('customer', { text: customer })]),
        ];
      }
      default:
        return 'reason' in record ? [said('reason', record.reason)] : [];
    }
  }
}
