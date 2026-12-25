import { ProjectErrors } from '@u7-dev/domain/projects/contract';
import { NewProjectScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const ASK =
  'Как назовём? Пришли имя, коротко, как будем звать проект между собой. Дальше спрошу про результат, заказчика и срок.';
const SEEN = 'Проект увидят все, кто откроет бота.';
const NOT_YOURS = 'Заводить проекты может только координатор.';

/** «Новый проект» в беседе: имя можно прислать сразу. */
export const NewProjectView = ScreenPresenter.of(NewProjectScreenDef, {
  caught: {
    [ProjectErrors.NAME_TAKEN.code]:
      'Такое имя уже есть или было у другого проекта. Придумай другое.',
  },
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(NewProjectScreenDef.label).paragraph();
    if (data?.canStart !== true) {
      return kit.message(text.text(NOT_YOURS).build());
    }
    return kit.message(text.text(ASK).paragraph().text(SEEN).build());
  },
});
