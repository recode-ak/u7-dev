import { HowWeWorkScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const PARTS =
  'Мы не просим согласовать всё до конца заранее. Договариваемся о ближайшей небольшой части, делаем её и показываем. Ты пробуешь, и вместе решаем, что дальше.';
const PRICE =
  'Заказчик платит помесячно, за отработанные часы, или за каждую готовую часть. Сумма зависит от задачи: договоримся о ней в самом начале, до работы. Без предупреждения она не вырастет.';
const WRITE = 'Напиши, что нужно: с этого и начнём.';

/** «Как мы работаем» в беседе. */
export const HowWeWorkView = ScreenPresenter.of(HowWeWorkScreenDef, {
  render: (_view, kit) =>
    kit.message(
      new TextBuilder()
        .bold(HowWeWorkScreenDef.label)
        .line()
        .text(PARTS)
        .paragraph()
        .text(PRICE)
        .paragraph()
        .text(WRITE)
        .build(),
    ),
});
