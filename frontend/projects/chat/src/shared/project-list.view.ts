import { ProjectListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { noProjects } from './no-projects';
import { projectLines } from './project-lines';

const SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
/** «Дела» в беседе. */
export const ProjectListView = ScreenPresenter.of(ProjectListScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('pages', ['first', 'more'])
      .join('manage', ['start', 'wantOrder', 'options']);
    const { label } = ProjectListScreenDef;
    const company = data?.company;
    const text = new TextBuilder().bold(
      company === undefined ? label : `${label} ${company}`,
    );
    if (data === undefined) return kit.message(text.build(), options);
    const { readable, projects } = data;
    if (!readable) text.paragraph().text(SILENT);
    else if (projects.length === 0) text.paragraph().text(noProjects(data));
    else {
      text.paragraph().bold('Проекты');
      for (const project of projects) projectLines(text, project);
    }
    return kit.message(text.build(), options);
  },
});
