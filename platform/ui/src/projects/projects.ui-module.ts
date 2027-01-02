import { UiModuleDef } from 'dmg-ui';
import { AcceptGoalPlugDef } from './goal-tasks/accept-goal.plug';
import { ReworkGoalPlugDef } from './goal-tasks/rework-goal.plug';
import { OpenProjectStoryDef } from './open-project/open-project.story';
import { EditProjectScreenDef } from './run-projects/edit-project.screen';
import { NewProjectScreenDef } from './run-projects/new-project.screen';
import { RunProjectsStoryDef } from './run-projects/run-projects.story';
import { ClosedDeedsScreenDef } from './see-projects/closed-deeds.screen';
import { CurrentDeedsScreenDef } from './see-projects/current-deeds.screen';
import { DaySummariesScreenDef } from './see-projects/day-summaries.screen';
import { DaySummaryNotificationDef } from './see-projects/day-summary.notification';
import { ProjectHistoryScreenDef } from './see-projects/project-history.screen';
import { ProjectWorkScreenDef } from './see-projects/project-work.screen';
import { ReportPartsScreenDef } from './see-projects/report-parts.screen';
import { SeeProjectsStoryDef } from './see-projects/see-projects.story';
import { TaskCardScreenDef } from './see-projects/task-card.screen';
import { WaitingDeedsScreenDef } from './see-projects/waiting-deeds.screen';
import { WeekReportNotificationDef } from './see-projects/week-report.notification';
import { WeekReportsScreenDef } from './see-projects/week-reports.screen';
import { GoalCardScreenDef } from './shared/goal-card.screen';
import { GoalListScreenDef } from './shared/goal-list.screen';
import { GoalOptionsScreenDef } from './shared/goal-options.screen';
import { ProjectCardScreenDef } from './shared/project-card.screen';
import { ProjectListScreenDef } from './shared/project-list.screen';
import { ProjectMoreScreenDef } from './shared/project-more.screen';
import { ProjectOptionsScreenDef } from './shared/project-options.screen';
import { SummaryTimesScreenDef } from './shared/summary-times.screen';
// gen:imports

/** Раздел «Дела»: смотреть и вести; сами проекты и работу хранит open-polis. */
export const ProjectsUiModuleDef = UiModuleDef.define({
  name: 'projects',
  label: 'Дела',
  description:
    'Показывает, чем компания занята и что уже сделано; координатор заводит и меняет здесь проекты.',
  screens: [
    ProjectListScreenDef,
    ProjectCardScreenDef,
    ProjectWorkScreenDef,
    DaySummariesScreenDef,
    ReportPartsScreenDef,
    SummaryTimesScreenDef,
    WeekReportsScreenDef,
    ProjectHistoryScreenDef,
    NewProjectScreenDef,
    EditProjectScreenDef,
    GoalCardScreenDef,
    GoalListScreenDef,
    GoalOptionsScreenDef,
    ProjectOptionsScreenDef,
    TaskCardScreenDef,
    ProjectMoreScreenDef,
    WaitingDeedsScreenDef,
    CurrentDeedsScreenDef,
    ClosedDeedsScreenDef,
    // gen:screens
  ],
  stories: [
    SeeProjectsStoryDef,
    RunProjectsStoryDef,
    OpenProjectStoryDef,
    // gen:stories
  ],
  notifications: [
    DaySummaryNotificationDef,
    WeekReportNotificationDef,
    // gen:notifications
  ],
  sockets: [
    // gen:sockets
  ],
  plugs: [
    AcceptGoalPlugDef,
    ReworkGoalPlugDef,
    // gen:plugs
  ],
});
