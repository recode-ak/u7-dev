import { TextListScreenDef, TextPartScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from '../shared/marked';
import { ONLY_LEADER } from './only-leader.const';

const EMPTY = 'Пока пусто. Нажми «Изменить» и напиши — люди увидят это сразу.';
const NICK_BELOW =
  'Ник руководителя под этим текстом бот пока ставит сам. Напишешь свой — впиши ник и телефон прямо в него: бот ничего не добавит.';
const UNREACHABLE =
  'В этом тексте нет ни ника, ни телефона: люди не увидят, куда писать. Жми «Изменить» и допиши.';

/** Текст части в беседе — таким, каким его видят люди. */
export const TextPartView = ScreenPresenter.of(TextPartScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(TextPartScreenDef.label);
    const { part, canEdit } = data;
    const text = new TextBuilder()
      .bold(TextListScreenDef.actions[part].label)
      .paragraph();
    marked(text, data.text ?? EMPTY);
    if (canEdit && data.nickBelow) text.paragraph().text(NICK_BELOW);
    if (canEdit && data.unreachable) text.paragraph().bold(UNREACHABLE);
    if (!canEdit) text.paragraph().text(ONLY_LEADER);
    return kit.message(text.build());
  },
});
