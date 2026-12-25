import { ProjectsUiModuleDef } from '@u7-dev/ui';
import { ChatViews } from 'dmg-ui/chat-ui';
import { EditProjectView } from './run-projects/edit-project.view';
import { NewProjectView } from './run-projects/new-project.view';
import { ProjectHistoryView } from './see-projects/project-history.view';
import { ProjectWorkView } from './see-projects/project-work.view';
import { ProjectCardView } from './shared/project-card.view';
import { ProjectListView } from './shared/project-list.view';
import { ProjectOptionsView } from './shared/project-options.view';
import { StageCardView } from './shared/stage-card.view';
import { StageListView } from './shared/stage-list.view';
import { StageOptionsView } from './shared/stage-options.view';
// gen:imports

/** Представления модуля `projects` в канале `chat`. */
export const projectsChatViews = ChatViews.of(ProjectsUiModuleDef, [
  ProjectListView,
  ProjectCardView,
  ProjectWorkView,
  ProjectHistoryView,
  NewProjectView,
  EditProjectView,
  StageCardView,
  StageListView,
  StageOptionsView,
  ProjectOptionsView,
  // gen:views
]);
