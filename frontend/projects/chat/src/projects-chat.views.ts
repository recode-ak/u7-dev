import { ProjectsUiModuleDef } from '@u7-dev/ui';
import { ChatViews } from 'dmg-ui/chat-ui';
import { ProjectCardView } from './see-projects/project-card.view';
import { ProjectListView } from './see-projects/project-list.view';
import { ProjectWorkView } from './see-projects/project-work.view';
// gen:imports

/** Представления модуля `projects` в канале `chat`. */
export const projectsChatViews = ChatViews.of(ProjectsUiModuleDef, [
  ProjectListView,
  ProjectCardView,
  ProjectWorkView,
  // gen:views
]);
