import { fact } from '@u7-dev/chat-kit';
import { CoreErrors } from 'dmg-core';
import type { DataOf } from 'dmg-ui';
import {
  PlugLines,
  ScreenPresenter,
  TextBuilder,
  type ViewOption,
  ViewRows,
} from 'dmg-ui/chat-ui';
import { MyTasksScreenDef } from 'open-polis/tasks-ui';

type Card = NonNullable<DataOf<typeof MyTasksScreenDef>['card']>;

/** Наше слово вместо «Моих задач» пакета (Нурболат, 2026-12-28). */
const LABEL = 'На мне';
const SILENT = 'Задачи временно недоступны. Попробуй чуть позже.';
const EMPTY = 'Ничего не ждёт. Когда появится задача, она будет здесь.';
const GONE = 'Эта задача тебя больше не ждёт.';
const DECIDE = 'decide';

/**
 * Карточка вида отдаёт строки готовым текстом «Подпись: значение»: подпись —
 * до первого двоеточия, дальше — слова человека, их не трогаем.
 */
const LABELED = /^([^:\n]{1,30}): ([\s\S]*)$/;

const line = (text: TextBuilder, said: string) => {
  const [, label, value] = LABELED.exec(said) ?? [];
  if (label === undefined || value === undefined) text.text(said);
  else fact(text, label, value);
};

const card = (text: TextBuilder, shown: Card) => {
  const { waits } = shown;
  if (shown.kind === 'plain') {
    text.bold(shown.text);
    for (const { label, text: value } of shown.facts) {
      fact(text.line(), label, value);
    }
    fact(text.line(), waits.label, waits.text);
    return;
  }
  const { title = '', lines = [], facts = [] } = shown.case.texts;
  text.bold(title);
  for (const said of lines) line(text.line(), said);
  text.paragraph();
  for (const said of facts) {
    line(text, said);
    text.line();
  }
  fact(text, waits.label, waits.text);
  const choices = PlugLines.variants(shown.case);
  if (choices.length > 0) text.paragraph().text(choices.join('\n'));
};

/** К остальным задачам — тем же словом. */
const named = (option: ViewOption): ViewOption =>
  option.kind === 'action' && option.name === 'all'
    ? { ...option, label: LABEL }
    : option;

/**
 * «На мне» — «Мои задачи» пакета по-нашему: экран — open-polis, вид — свой. Решения — первым
 * рядом: ради них экран и открыт. Без «.view» в имени: экран описан в пакете,
 * а NM-01 ищет описание у нас.
 */
export const MyTasksView = ScreenPresenter.of(MyTasksScreenDef, {
  caught: { [CoreErrors.SERVICE_UNAVAILABLE.code]: SILENT },
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(LABEL);
    const { card: shown, page, total, more, gone } = data;
    const decide =
      shown?.kind === 'case'
        ? shown.case.variants.map(({ action }) => action)
        : [];
    const { options } = ViewRows.of(kit.options.map(named))
      .join(DECIDE, decide)
      .join('pages', ['previous', 'next'])
      .join('errands', ['give', 'authored']);
    if (shown === undefined) {
      const text = new TextBuilder().bold(LABEL).paragraph();
      return kit.message(text.text(gone ? GONE : EMPTY).build(), options);
    }
    const text = new TextBuilder()
      .bold(`${LABEL} · ${page + 1} из ${total}`)
      .paragraph();
    card(text, shown);
    if (more) {
      text
        .paragraph()
        .text(`Это первые ${total}: остальные появятся, когда разберёшь эти.`);
    }
    return kit.message(text.build(), [
      ...options.filter(({ row }) => row === DECIDE),
      ...options.filter(({ row }) => row !== DECIDE),
    ]);
  },
});
