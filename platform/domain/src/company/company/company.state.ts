import { BaseEntityFields, F } from 'dmg-core';
import * as v from 'valibot';
import type { CompanyPart } from './company.parts';

/** Больше Telegram в одно сообщение вместе с ником не вместит. */
export const TEXT_MAX = 3000;

/**
 * Текст части «Приёмной», как его видят люди, строкой с лёгким markdown: предел
 * считает и знаки. В нём бывают личные
 * телефоны, поэтому в журнал операций значение не идёт.
 */
export const CompanyText = F.sensitive(
  v.pipe(
    v.string(),
    v.regex(/\S/, 'Текст пустой'),
    v.maxLength(TEXT_MAX, `Не длиннее ${TEXT_MAX} знаков вместе с оформлением`),
    v.description('Текст'),
  ),
);

/** Правленая часть; `text` или `previous` нет — там начальный текст или пусто. */
const TextRecord = v.object({
  text: v.optional(CompanyText),
  previous: v.optional(CompanyText),
  authorId: F.uuid('написавшего'),
});

export type TextRecord = v.InferOutput<typeof TextRecord>;

const part = (label: string) =>
  v.pipe(v.optional(TextRecord), v.description(label));

/** Entity агрегата — единственное место структуры состояния. */
export const CompanyState = v.object({
  ...BaseEntityFields,
  texts: v.pipe(
    v.object({
      invitation: part('Приглашение руководителя'),
      order: part('Страница «Хочу заказать»'),
      orderContact: part('Страница «Обсудить заказ»'),
      work: part('Страница «Работать у нас»'),
      workContact: part('Страница «Обсудить работу»'),
      howWeWork: part('Страница «Как мы работаем»'),
    } satisfies Record<CompanyPart, unknown>),
    v.description('Правленые части; нет части — её не правили'),
  ),
  /** Необязательное: прежние файлы без него открываются, а прежний код его не читает. */
  announcedTo: v.pipe(
    v.optional(F.timestamp('конца дня, о котором сказано')),
    v.description(
      'Конец последнего дня, об итоге которого сказали организаторам; нет — ещё не говорили',
    ),
  ),
  /** Необязательное по той же причине. */
  announcedWeek: v.pipe(
    v.optional(F.day('Последний день недели, о которой сказано')),
    v.description(
      'Последний день недели, об итоге которой сказали организаторам; нет — ещё не говорили',
    ),
  ),
  status: F.picklist(['active'], 'Статус'),
});

export type CompanyState = v.InferOutput<typeof CompanyState>;
