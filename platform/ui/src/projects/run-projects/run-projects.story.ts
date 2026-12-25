import { StoryDef } from 'dmg-ui';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { NewProjectScreenDef } from './new-project.screen';
// gen:imports

/** Координатор ведёт проекты компании. Дверь — в «Проектах». */
export const RunProjectsStoryDef = StoryDef.define({
  name: 'runProjects',
  label: 'Ведение проектов',
  description: 'Координатор заводит проект компании.',
  callers: ['user'],
  goal: 'чтобы договорённость сразу была там, где её видят заказчик и команда',
  start: NewProjectScreenDef,
  screens: [
    NewProjectScreenDef,
    ProjectCardScreenDef,
    ProjectListScreenDef,
    // gen:screens
  ],
  outcomes: {},
});
