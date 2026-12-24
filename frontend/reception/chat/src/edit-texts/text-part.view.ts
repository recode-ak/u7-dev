import { TextListScreenDef, TextPartScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from '../shared/marked';
import { ONLY_LEADER } from './only-leader.const';

type Part = DataOf<typeof TextPartScreenDef>['part'];

const EMPTY =
  'Пока пусто. Нажми «Изменить» и напиши — люди увидят на странице «Руководитель».';
const EMPTY_PHONE =
  'Пока пусто. Нажми «Изменить» и пришли номер с плюсом, например +70000000000.';

const EMPTY_REPLY_TIME =
  'Пока пусто. Нажми «Изменить» и напиши, например: «Отвечаю в тот же день».';
const CONTACTS = 'Ник и телефон я поставлю под текстом сам.';

const empty = (part: Part) => {
  if (part === 'phone') return EMPTY_PHONE;
  return part === 'replyTime' ? EMPTY_REPLY_TIME : EMPTY;
};

/** Текст части в беседе — таким, каким его видят люди. */
export const TextPartView = ScreenPresenter.of(TextPartScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(TextPartScreenDef.label);
    const { part, canEdit } = data;
    const text = new TextBuilder()
      .bold(TextListScreenDef.actions[part].label)
      .paragraph();
    marked(text, data.text ?? empty(part));
    if (canEdit && part === 'order') text.paragraph().text(CONTACTS);
    if (!canEdit) text.paragraph().text(ONLY_LEADER);
    return kit.message(text.build());
  },
});
