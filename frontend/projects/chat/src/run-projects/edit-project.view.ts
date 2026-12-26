import { whole } from '@u7-dev/chat-kit';
import { ProjectErrors } from '@u7-dev/domain/projects/contract';
import { EditProjectScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { NAME_TAKEN } from '../shared/name-taken.const';

const SILENT = 'Проект сейчас не открывается, загляни чуть позже.';
const CLOSED = 'Проект уже закрыт, изменить его нельзя.';
const NOT_YOURS = 'Менять проект может координатор или тот, кто его ведёт.';
const KEPT = 'Прежнее останется в истории.';

/** «Изменить» в беседе: нынешние значения и кнопка у каждого. */
export const EditProjectView = ScreenPresenter.of(EditProjectScreenDef, {
  caught: {
    ...NAME_TAKEN,
    [ProjectErrors.REASON_REQUIRED.code]:
      'Срок уже называли, поэтому нужна причина.',
  },
  render: ({ data }, kit) => {
    const project = data?.project;
    if (project === undefined || data?.canEdit === undefined) {
      return kit.message(SILENT);
    }
    const { open, name, result, customer, dueWords, promised } = project;
    if (!open) return kit.message(CLOSED);
    if (!data.canEdit) return kit.message(NOT_YOURS);
    const {
      name: named,
      result: goal,
      customer: whose,
      due,
    } = EditProjectScreenDef.actions;
    const text = new TextBuilder()
      .bold(EditProjectScreenDef.label)
      .paragraph()
      .text(`${named.label}: ${name}`)
      .line()
      .text(`${goal.label}: ${result}`)
      .line()
      .text(`${whose.label}: ${customer ?? 'нет, делаем для себя'}`)
      .line()
      .text(`${due.label}: ${dueWords ?? (promised ? 'сняли' : 'нет')}`)
      .paragraph()
      .text(KEPT);
    const { options } = ViewRows.of(kit.options)
      .join('what', ['name', 'result'])
      .join('terms', ['customer', 'firstDue', 'dueAgain', 'due']);
    return whole(kit, text.build(), options);
  },
});
