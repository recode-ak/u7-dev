import { StoryDef } from 'dmg-ui';
import { DiscussOrderStoryDef } from '../../reception/discuss-order/discuss-order.story';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectListScreenDef } from './project-list.screen';
import { ProjectWorkScreenDef } from './project-work.screen';
// gen:imports

/** Чем занята компания. Исходов нет: человек смотрит и уходит, когда захочет. */
export const SeeProjectsStoryDef = StoryDef.define({
  name: 'seeProjects',
  label: 'Проекты компании',
  description:
    'Человек смотрит проекты компании, их части и что сделано за неделю.',
  callers: ['guest', 'user'],
  goal: 'чтобы видеть, где проект, и никого об этом не расспрашивать',
  start: ProjectCardScreenDef,
  screens: [
    ProjectListScreenDef,
    ProjectCardScreenDef,
    ProjectWorkScreenDef,
    // gen:screens
  ],
  leads: () => [DiscussOrderStoryDef],
  outcomes: {},
});
