import { StoryDef } from 'dmg-ui';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectOptionsScreenDef } from '../shared/project-options.screen';
import { StageCardScreenDef } from '../shared/stage-card.screen';
import { StageListScreenDef } from '../shared/stage-list.screen';
import { StageOptionsScreenDef } from '../shared/stage-options.screen';
import { EditProjectScreenDef } from './edit-project.screen';
import { NewProjectScreenDef } from './new-project.screen';
// gen:imports

/** Координатор заводит проекты компании, меняет он же или тот, кто проект ведёт. Дверь — в «Проектах». */
export const RunProjectsStoryDef = StoryDef.define({
  name: 'runProjects',
  label: 'Ведение проектов',
  description:
    'Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость.',
  callers: ['user'],
  goal: 'чтобы договорённость сразу была там, где её видят заказчик и команда',
  start: NewProjectScreenDef,
  screens: [
    NewProjectScreenDef,
    EditProjectScreenDef,
    ProjectCardScreenDef,
    ProjectListScreenDef,
    StageCardScreenDef,
    StageListScreenDef,
    StageOptionsScreenDef,
    ProjectOptionsScreenDef,
    // gen:screens
  ],
  outcomes: {},
});
