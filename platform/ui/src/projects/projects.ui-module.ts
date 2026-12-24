import { UiModuleDef } from 'dmg-ui';
import { ProjectCardScreenDef } from './see-projects/project-card.screen';
import { ProjectListScreenDef } from './see-projects/project-list.screen';
import { ProjectWorkScreenDef } from './see-projects/project-work.screen';
import { SeeProjectsStoryDef } from './see-projects/see-projects.story';
// gen:imports

/** Раздел «Проекты»: чтение; сами проекты и работу хранит open-polis. */
export const ProjectsUiModuleDef = UiModuleDef.define({
  name: 'projects',
  label: 'Проекты',
  description: 'Показывает, чем компания занята и что уже сделано.',
  screens: [
    ProjectListScreenDef,
    ProjectCardScreenDef,
    ProjectWorkScreenDef,
    // gen:screens
  ],
  stories: [
    SeeProjectsStoryDef,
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
