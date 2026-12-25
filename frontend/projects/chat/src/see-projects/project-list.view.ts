import { whole } from '@u7-dev/chat-kit';
import { ProjectListScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { progress } from '../shared/progress';

type Project = DataOf<typeof ProjectListScreenDef>['projects'][number];

const SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
const NONE =
  'Проектов пока нет: мы только начинаем. Есть задача — может, твой станет первым. Загляни в «Приёмную», там сказано, как нам написать.';
const COME_IN = 'Вот чем мы заняты. Открой проект — увидишь, что уже сделано.';

const CLOSED = { completed: 'Выполнен', stopped: 'Остановлен' } as const;

const describe = (text: TextBuilder, project: Project) => {
  const { name, customer, state, due, total } = project;
  text.paragraph().bold(name).line();
  text.text(customer === undefined ? 'Свой проект' : `Заказчик: ${customer}`);
  if (state !== 'open') text.line().text(CLOSED[state]);
  if (total > 0) text.line().text(progress(project));
  if (state === 'open' && due !== undefined) text.line().text(`Срок: ${due}`);
};

/** «Проекты» в беседе. */
export const ProjectListView = ScreenPresenter.of(ProjectListScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(ProjectListScreenDef.label);
    if (data === undefined) return kit.message(text.build());
    const { readable, projects } = data;
    text.paragraph();
    if (!readable) return kit.message(text.text(SILENT).build());
    if (projects.length === 0) return kit.message(text.text(NONE).build());
    text.text(COME_IN);
    for (const project of projects) describe(text, project);
    return whole(kit, text.build());
  },
});
