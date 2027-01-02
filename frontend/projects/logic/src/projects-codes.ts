import {
  AcceptGoalPlugDef,
  ClosedDeedsScreenDef,
  CurrentDeedsScreenDef,
  DaySummariesScreenDef,
  DaySummaryNotificationDef,
  EditProjectScreenDef,
  GoalCardScreenDef,
  GoalListScreenDef,
  GoalOptionsScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
  ProjectHistoryScreenDef,
  ProjectListScreenDef,
  ProjectMoreScreenDef,
  ProjectOptionsScreenDef,
  ProjectsUiModuleDef,
  ProjectWorkScreenDef,
  ReportPartsScreenDef,
  ReworkGoalPlugDef,
  SummaryTimesScreenDef,
  TaskCardScreenDef,
  WaitingDeedsScreenDef,
  WeekReportNotificationDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { CodeLoader, CodeLoaders } from 'dmg-ui';
import type { ProjectsSource } from './shared/projects-source.types';
// gen:imports

/** Реестр кода раздела «Дела»; чего платформа коду не передаёт, даёт раннер. */
export const projectsCodes = (source: ProjectsSource): CodeLoaders =>
  CodeLoaders.of(ProjectsUiModuleDef, [
    CodeLoader.screen(
      ProjectListScreenDef,
      async () =>
        new (await import('./shared/project-list.scode')).ProjectListScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      ProjectCardScreenDef,
      async () =>
        new (await import('./shared/project-card.scode')).ProjectCardScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      ProjectWorkScreenDef,
      async () =>
        new (
          await import('./see-projects/project-work.scode')
        ).ProjectWorkScreenCode(source),
    ),
    CodeLoader.screen(
      DaySummariesScreenDef,
      async () =>
        new (
          await import('./see-projects/day-summaries.scode')
        ).DaySummariesScreenCode(source),
    ),
    CodeLoader.screen(
      ReportPartsScreenDef,
      async () =>
        new (
          await import('./see-projects/report-parts.scode')
        ).ReportPartsScreenCode(source),
    ),
    CodeLoader.screen(
      SummaryTimesScreenDef,
      async () =>
        new (
          await import('./shared/summary-times.scode')
        ).SummaryTimesScreenCode(source),
    ),
    CodeLoader.screen(
      WeekReportsScreenDef,
      async () =>
        new (
          await import('./see-projects/week-reports.scode')
        ).WeekReportsScreenCode(source),
    ),
    CodeLoader.notification(
      WeekReportNotificationDef,
      async () =>
        new (
          await import('./see-projects/week-report.ncode')
        ).WeekReportNotificationCode(source),
    ),
    CodeLoader.notification(
      DaySummaryNotificationDef,
      async () =>
        new (
          await import('./see-projects/day-summary.ncode')
        ).DaySummaryNotificationCode(source),
    ),
    CodeLoader.screen(
      NewProjectScreenDef,
      async () =>
        new (
          await import('./run-projects/new-project.scode')
        ).NewProjectScreenCode(source),
    ),
    CodeLoader.screen(
      EditProjectScreenDef,
      async () =>
        new (
          await import('./run-projects/edit-project.scode')
        ).EditProjectScreenCode(source),
    ),
    CodeLoader.screen(
      ProjectHistoryScreenDef,
      async () =>
        new (
          await import('./see-projects/project-history.scode')
        ).ProjectHistoryScreenCode(source),
    ),
    CodeLoader.screen(
      GoalCardScreenDef,
      async () =>
        new (await import('./shared/goal-card.scode')).GoalCardScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      GoalListScreenDef,
      async () =>
        new (await import('./shared/goal-list.scode')).GoalListScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      GoalOptionsScreenDef,
      async () =>
        new (
          await import('./shared/goal-options.scode')
        ).GoalOptionsScreenCode(),
    ),
    CodeLoader.screen(
      ProjectOptionsScreenDef,
      async () =>
        new (
          await import('./shared/project-options.scode')
        ).ProjectOptionsScreenCode(),
    ),
    CodeLoader.screen(
      TaskCardScreenDef,
      async () =>
        new (await import('./see-projects/task-card.scode')).TaskCardScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      ProjectMoreScreenDef,
      async () =>
        new (await import('./shared/project-more.scode')).ProjectMoreScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      WaitingDeedsScreenDef,
      async () =>
        new (
          await import('./see-projects/waiting-deeds.scode')
        ).WaitingDeedsScreenCode(source),
    ),
    CodeLoader.screen(
      CurrentDeedsScreenDef,
      async () =>
        new (
          await import('./see-projects/current-deeds.scode')
        ).CurrentDeedsScreenCode(source),
    ),
    CodeLoader.screen(
      ClosedDeedsScreenDef,
      async () =>
        new (
          await import('./see-projects/closed-deeds.scode')
        ).ClosedDeedsScreenCode(source),
    ),
    CodeLoader.plug(
      AcceptGoalPlugDef,
      async () =>
        new (await import('./goal-tasks/accept-goal.pcode')).AcceptGoalPlugCode(
          source,
        ),
    ),
    CodeLoader.plug(
      ReworkGoalPlugDef,
      async () =>
        new (
          await import('./goal-tasks/rework-goal.pcode')
        ).ReworkGoalPlugCode(),
    ),
    // gen:codes
  ]);
