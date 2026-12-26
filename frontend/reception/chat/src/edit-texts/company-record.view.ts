import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { CompanyRecordScreenDef, TextListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { ONLY_LEADER } from './only-leader.const';

const SEEN = {
  description: 'Люди видят это на «Старте» и в «О компании».',
  voicePath: 'Люди видят это в «О компании»: как у нас получают Голос.',
};
const EMPTY = 'Пока пусто. Нажми «Изменить» и напиши — люди увидят это сразу.';
const NOTHING = 'Пока пусто.';
const SILENT = 'Текст сейчас не открывается, загляни чуть позже.';

/** Запись о компании в беседе: где её видят и что в ней сейчас. */
export const CompanyRecordView = ScreenPresenter.of(CompanyRecordScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(CompanyRecordScreenDef.label);
    const { part, readable, canEdit } = data;
    const text = new TextBuilder()
      .bold(TextListScreenDef.actions[part].label)
      .paragraph();
    if (!readable) return kit.message(text.text(SILENT).build());
    text
      .text(SEEN[part])
      .paragraph()
      .text(data.text ?? (canEdit ? EMPTY : NOTHING));
    if (!canEdit) text.paragraph().text(ONLY_LEADER);
    return whole(kit, text.build(), kit.options, NOTE_ROOM);
  },
});
