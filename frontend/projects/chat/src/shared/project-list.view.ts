import { ProjectListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { NO_PROJECTS, START_FIRST } from './no-projects.const';

const SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
const COME_IN = 'Вот чем мы заняты. Открой проект — увидишь, что уже сделано.';

/** «Проекты» в беседе. */
export const ProjectListView = ScreenPresenter.of(ProjectListScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(ProjectListScreenDef.label);
    if (data === undefined) return kit.message(text.build());
    const { readable, projects } = data;
    text.paragraph();
    if (!readable) return kit.message(text.text(SILENT).build());
    if (projects.length === 0) {
      const none = data.canStart ? START_FIRST : NO_PROJECTS;
      return kit.message(text.text(none).build());
    }
    return kit.message(text.text(COME_IN).build());
  },
});
