import { HaveTaskScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const TELL =
  'Расскажи о своей задаче, как рассказал бы знакомому: что мешает, что теряется, на что уходит время. Разбираться в IT не нужно.';
const EXAMPLES =
  'Например: заказы теряются в переписке, запись ведётся в тетради, люди стоят в очереди.';
/** Ника сейчас нет: как связаться, скажет страница руководителя. */
const NO_NICK = 'Как написать руководителю — нажми «Руководитель».';
const FILES = 'Туда можно отправить и файлы, и голосовые.';

/** «Хочу заказать» в беседе. Ник — ссылка в личную переписку. */
export const HaveTaskView = ScreenPresenter.of(HaveTaskScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder()
      .bold(HaveTaskScreenDef.label)
      .paragraph()
      .text(TELL)
      .paragraph()
      .text(EXAMPLES)
      .paragraph();
    const nick = data?.nick;
    if (nick === undefined) return kit.message(text.text(NO_NICK).build());
    text
      .text('Перейди в личку к руководителю — ')
      .link(`@${nick}`, `https://t.me/${nick}`)
      .text(` — и напиши, что ты хочешь. ${FILES}`);
    return kit.message(text.build());
  },
});
