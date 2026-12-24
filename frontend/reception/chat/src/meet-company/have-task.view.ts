import { HaveTaskScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const TELL =
  'Расскажи о своей задаче так, как рассказал бы знакомому: что мешает, что теряется, на что уходит время. Знать IT не нужно.';
const EXAMPLES =
  'Например: теряются заказы в переписке, запись ведётся в тетради, люди стоят в очереди.';
const ANSWER =
  'Скажем, можно ли помочь и как. Хватит простого и дешёвого — так и скажем. Не нужно ничего — тоже.';

/** «Хочу заказать» в беседе. */
export const HaveTaskView = ScreenPresenter.of(HaveTaskScreenDef, {
  render: (_view, kit) =>
    kit.message(
      new TextBuilder()
        .bold(HaveTaskScreenDef.label)
        .line()
        .text(TELL)
        .paragraph()
        .text(EXAMPLES)
        .paragraph()
        .text(ANSWER)
        .build(),
    ),
});
