import { ProjectListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { noProjects } from './no-projects';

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
      return kit.message(text.text(noProjects(data)).build());
    }
    return kit.message(text.text(COME_IN).build());
  },
});
