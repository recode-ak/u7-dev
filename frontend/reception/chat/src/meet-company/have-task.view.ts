import { HaveTaskScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const TELL =
  'Расскажи о своей задаче, как рассказал бы знакомому: что мешает, что теряется, на что уходит время. Разбираться в IT не нужно.';
const EXAMPLES =
  'Например: заказы теряются в переписке, запись ведётся в тетради, люди стоят в очереди.';

const BOTH = `Хочешь поговорить о своём заказе — есть два пути:
1. Перейди по нику в личку и пиши прямо в Telegram, отправляй документы и голосовые.
2. Позвони по телефону ниже.`;
const WRITE =
  'Хочешь поговорить о своём заказе — перейди по нику в личку и пиши прямо в Telegram, отправляй документы и голосовые.';
const CALL = 'Хочешь поговорить о своём заказе — позвони по телефону ниже.';
/** Ни ника, ни телефона: как связаться, скажет страница руководителя. */
const NOTHING = 'Как написать руководителю — нажми «Руководитель».';

type Contacts = DataOf<typeof HaveTaskScreenDef>;

const ways = ({ nick, phone }: Contacts): string => {
  if (nick === undefined) return CALL;
  return phone === undefined ? WRITE : BOTH;
};

/** «Хочу заказать» в беседе. Ник — ссылка в личную переписку. */
export const HaveTaskView = ScreenPresenter.of(HaveTaskScreenDef, {
  render: ({ data = {} }, kit) => {
    const text = new TextBuilder()
      .bold(HaveTaskScreenDef.label)
      .paragraph()
      .text(TELL)
      .paragraph()
      .text(EXAMPLES)
      .paragraph();
    const { nick, phone } = data;
    if (nick === undefined && phone === undefined) {
      return kit.message(text.text(NOTHING).build());
    }
    text.text(ways(data)).paragraph();
    if (nick !== undefined) {
      text
        .text('Написать в Telegram: ')
        .link(`@${nick}`, `https://t.me/${nick}`);
      if (phone !== undefined) text.line();
    }
    if (phone !== undefined) text.text(`Позвонить: ${phone}`);
    return kit.message(text.build());
  },
});
