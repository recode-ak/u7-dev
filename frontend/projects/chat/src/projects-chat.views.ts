import { ProjectsUiModuleDef } from '@u7-dev/ui';
import { ChatViews } from 'dmg-ui/chat-ui';
import { EditProjectView } from './run-projects/edit-project.view';
import { NewProjectView } from './run-projects/new-project.view';
import { ClosedDeedsView } from './see-projects/closed-deeds.view';
import { CurrentDeedsView } from './see-projects/current-deeds.view';
import { DaySummariesView } from './see-projects/day-summaries.view';
import { DaySummaryView } from './see-projects/day-summary.view';
import { ProjectHistoryView } from './see-projects/project-history.view';
import { ProjectWorkView } from './see-projects/project-work.view';
import { ReportPartsView } from './see-projects/report-parts.view';
import { TaskCardView } from './see-projects/task-card.view';
import { WaitingDeedsView } from './see-projects/waiting-deeds.view';
import { WeekReportView } from './see-projects/week-report.view';
import { WeekReportsView } from './see-projects/week-reports.view';
import { GoalCardView } from './shared/goal-card.view';
import { GoalListView } from './shared/goal-list.view';
import { GoalOptionsView } from './shared/goal-options.view';
import { ProjectCardView } from './shared/project-card.view';
import { ProjectListView } from './shared/project-list.view';
import { ProjectMoreView } from './shared/project-more.view';
import { ProjectOptionsView } from './shared/project-options.view';
import { SummaryTimesView } from './shared/summary-times.view';
// gen:imports

/** Представления модуля `projects` в канале `chat`. */
export const projectsChatViews = ChatViews.of(ProjectsUiModuleDef, [
  ProjectListView,
  ProjectCardView,
  ProjectWorkView,
  DaySummariesView,
  DaySummaryView,
  ReportPartsView,
  SummaryTimesView,
  WeekReportView,
  WeekReportsView,
  ProjectHistoryView,
  NewProjectView,
  EditProjectView,
  GoalCardView,
  GoalListView,
  GoalOptionsView,
  ProjectOptionsView,
  TaskCardView,
  ProjectMoreView,
  WaitingDeedsView,
  CurrentDeedsView,
  ClosedDeedsView,
  // gen:views
]);
