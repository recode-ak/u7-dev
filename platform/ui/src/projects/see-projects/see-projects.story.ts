import { StoryDef } from 'dmg-ui';
import { HandleTaskStoryDef } from 'open-polis/tasks-ui';
import { DiscussOrderStoryDef } from '../../reception/discuss-order/discuss-order.story';
import { RunProjectsStoryDef } from '../run-projects/run-projects.story';
import { GoalCardScreenDef } from '../shared/goal-card.screen';
import { GoalListScreenDef } from '../shared/goal-list.screen';
import { GoalOptionsScreenDef } from '../shared/goal-options.screen';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectMoreScreenDef } from '../shared/project-more.screen';
import { ProjectOptionsScreenDef } from '../shared/project-options.screen';
import { SummaryTimesScreenDef } from '../shared/summary-times.screen';
import { ClosedDeedsScreenDef } from './closed-deeds.screen';
import { CurrentDeedsScreenDef } from './current-deeds.screen';
import { DaySummariesScreenDef } from './day-summaries.screen';
import { ProjectHistoryScreenDef } from './project-history.screen';
import { ProjectWorkScreenDef } from './project-work.screen';
import { ReportPartsScreenDef } from './report-parts.screen';
import { TaskCardScreenDef } from './task-card.screen';
import { WaitingDeedsScreenDef } from './waiting-deeds.screen';
import { WeekReportsScreenDef } from './week-reports.screen';
// gen:imports

/**
 * Чем занята компания. Исходов нет: человек смотрит и уходит, когда захочет.
 * Гостя нет: неопознанному бот отвечает разовым сообщением без кнопок, а на
 * карточке цели принимающий ещё и решает.
 */
export const SeeProjectsStoryDef = StoryDef.define({
  name: 'seeProjects',
  label: 'Дела компании',
  description:
    'Человек смотрит проекты компании, цели и задачи внутри них, что сделано за неделю и за день и что меняли.',
  callers: ['user'],
  goal: 'чтобы видеть, где проект, и никого об этом не расспрашивать',
  start: ProjectListScreenDef,
  screens: [
    ProjectListScreenDef,
    ProjectCardScreenDef,
    ProjectMoreScreenDef,
    ProjectWorkScreenDef,
    DaySummariesScreenDef,
    ReportPartsScreenDef,
    SummaryTimesScreenDef,
    WeekReportsScreenDef,
    ProjectHistoryScreenDef,
    GoalCardScreenDef,
    GoalListScreenDef,
    GoalOptionsScreenDef,
    ProjectOptionsScreenDef,
    TaskCardScreenDef,
    WaitingDeedsScreenDef,
    CurrentDeedsScreenDef,
    ClosedDeedsScreenDef,
    // gen:screens
  ],
  leads: () => [DiscussOrderStoryDef, RunProjectsStoryDef, HandleTaskStoryDef],
  outcomes: {},
});
