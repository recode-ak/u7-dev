import { HaveTaskScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const TELL =
  'Расскажи о своей задаче так, как рассказал бы знакомому: что мешает, что теряется, на что уходит время. Знать IT не нужно.';
const EXAMPLES =
  'Например: теряются заказы в переписке, запись ведётся в тетради, люди стоят в очереди.';
const WRITE =
  'Нажми «Руководитель», перейди к нему в личку и напиши. Туда можно отправить и файлы, и голосовые.';

/** «Хочу заказать» в беседе. */
export const HaveTaskView = ScreenPresenter.of(HaveTaskScreenDef, {
  render: (_view, kit) =>
    kit.message(
      new TextBuilder()
        .bold(HaveTaskScreenDef.label)
        .paragraph()
        .text(TELL)
        .paragraph()
        .text(EXAMPLES)
        .paragraph()
        .text(WRITE)
        .build(),
    ),
});
