import { StoryDef } from 'dmg-ui';
import { DiscussOrderStoryDef } from '../../reception/discuss-order/discuss-order.story';
import { RunProjectsStoryDef } from '../run-projects/run-projects.story';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectHistoryScreenDef } from './project-history.screen';
import { ProjectWorkScreenDef } from './project-work.screen';
// gen:imports

/** Чем занята компания. Исходов нет: человек смотрит и уходит, когда захочет. */
export const SeeProjectsStoryDef = StoryDef.define({
  name: 'seeProjects',
  label: 'Проекты компании',
  description:
    'Человек смотрит проекты компании, их части, что сделано за неделю и что меняли.',
  callers: ['guest', 'user'],
  goal: 'чтобы видеть, где проект, и никого об этом не расспрашивать',
  start: ProjectCardScreenDef,
  screens: [
    ProjectListScreenDef,
    ProjectCardScreenDef,
    ProjectWorkScreenDef,
    ProjectHistoryScreenDef,
    // gen:screens
  ],
  leads: () => [DiscussOrderStoryDef, RunProjectsStoryDef],
  outcomes: {},
});
