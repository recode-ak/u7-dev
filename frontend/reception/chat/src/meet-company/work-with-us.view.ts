import { WorkWithUsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const WELCOME =
  'Нет опыта? Не страшно. Заказы у нас настоящие, а компания только начинает свой путь: можно встать у истоков и работать напрямую с руководителем. Нужны не только айтишники, но и те, кто умеет организовать работу и держать порядок.';
const WAYS =
  'Работать можно по-разному: зарабатывать на заказах, сделать что-то бесплатно, как стажировку, или совмещать. Как удобнее, решаешь ты, а об условиях и оплате договоримся заранее, до начала работы.';
const WRITE =
  'Напиши руководителю, что умеешь и чего хочешь. Заказов ещё не было — так и скажи, это нормально.';

/** «Работать у нас» в беседе. */
export const WorkWithUsView = ScreenPresenter.of(WorkWithUsScreenDef, {
  render: (_view, kit) =>
    kit.message(
      new TextBuilder()
        .bold(WorkWithUsScreenDef.label)
        .paragraph()
        .text(WELCOME)
        .paragraph()
        .text(WAYS)
        .paragraph()
        .text(WRITE)
        .build(),
    ),
});
