import { StoryDef } from 'dmg-ui';
import { GoalCardScreenDef } from '../shared/goal-card.screen';
import { GoalListScreenDef } from '../shared/goal-list.screen';
import { GoalOptionsScreenDef } from '../shared/goal-options.screen';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectMoreScreenDef } from '../shared/project-more.screen';
import { ProjectOptionsScreenDef } from '../shared/project-options.screen';
import { SummaryTimesScreenDef } from '../shared/summary-times.screen';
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
    ProjectMoreScreenDef,
    ProjectListScreenDef,
    GoalCardScreenDef,
    GoalListScreenDef,
    GoalOptionsScreenDef,
    ProjectOptionsScreenDef,
    SummaryTimesScreenDef,
    // gen:screens
  ],
  outcomes: {},
});
