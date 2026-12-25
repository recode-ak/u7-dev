import { UiModuleDef } from 'dmg-ui';
import { EditProjectScreenDef } from './run-projects/edit-project.screen';
import { NewProjectScreenDef } from './run-projects/new-project.screen';
import { RunProjectsStoryDef } from './run-projects/run-projects.story';
import { ProjectHistoryScreenDef } from './see-projects/project-history.screen';
import { ProjectWorkScreenDef } from './see-projects/project-work.screen';
import { SeeProjectsStoryDef } from './see-projects/see-projects.story';
import { ProjectCardScreenDef } from './shared/project-card.screen';
import { ProjectListScreenDef } from './shared/project-list.screen';
// gen:imports

/** Раздел «Проекты»: смотреть и вести; сами проекты и работу хранит open-polis. */
export const ProjectsUiModuleDef = UiModuleDef.define({
  name: 'projects',
  label: 'Проекты',
  description:
    'Показывает, чем компания занята и что уже сделано; координатор заводит и меняет здесь проекты.',
  screens: [
    ProjectListScreenDef,
    ProjectCardScreenDef,
    ProjectWorkScreenDef,
    ProjectHistoryScreenDef,
    NewProjectScreenDef,
    EditProjectScreenDef,
    // gen:screens
  ],
  stories: [
    SeeProjectsStoryDef,
    RunProjectsStoryDef,
    // gen:stories
  ],
  notifications: [
    // gen:notifications
  ],
  sockets: [
    // gen:sockets
  ],
  plugs: [
    // gen:plugs
  ],
});
