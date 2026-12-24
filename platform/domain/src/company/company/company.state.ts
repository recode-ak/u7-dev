import { BaseEntityFields, F } from 'dmg-core';
import * as v from 'valibot';
import type { CompanyPart } from './company.parts';

/** Больше Telegram в одно сообщение вместе с ником и телефоном не вместит. */
export const TEXT_MAX = 3000;

/**
 * Текст части «Приёмной», как его видят люди. Среди частей — телефон, поэтому
 * в журнал операций значение не идёт.
 */
export const CompanyText = F.sensitive(
  v.pipe(
    v.string(),
    v.regex(/\S/, 'Текст пустой'),
    v.maxLength(TEXT_MAX, `Не длиннее ${TEXT_MAX} знаков`),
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
      phone: part('Телефон руководителя'),
      replyTime: part('Срок ответа руководителя'),
      order: part('Страница «Хочу заказать»'),
      work: part('Страница «Работать у нас»'),
      howWeWork: part('Страница «Как мы работаем»'),
    } satisfies Record<CompanyPart, unknown>),
    v.description('Правленые части; нет части — её не правили'),
  ),
  status: F.picklist(['active'], 'Статус'),
});

export type CompanyState = v.InferOutput<typeof CompanyState>;
