/** Вход UI u7-dev: набор, разделы, сторис и экраны. */

export { AcceptGoalPlugDef } from './projects/goal-tasks/accept-goal.plug';
export { GoalTaskRefs } from './projects/goal-tasks/goal-task.refs';
export { ReworkGoalPlugDef } from './projects/goal-tasks/rework-goal.plug';
export { OpenProjectStoryDef } from './projects/open-project/open-project.story';
export { ProjectsUiModuleDef } from './projects/projects.ui-module';
export { EditProjectScreenDef } from './projects/run-projects/edit-project.screen';
export { NewProjectScreenDef } from './projects/run-projects/new-project.screen';
export { RunProjectsStoryDef } from './projects/run-projects/run-projects.story';
export { ClosedDeedsScreenDef } from './projects/see-projects/closed-deeds.screen';
export { CurrentDeedsScreenDef } from './projects/see-projects/current-deeds.screen';
export { DaySummariesScreenDef } from './projects/see-projects/day-summaries.screen';
export { DaySummaryNotificationDef } from './projects/see-projects/day-summary.notification';
export type { Deeds } from './projects/see-projects/deeds.fields';
export { ProjectHistoryScreenDef } from './projects/see-projects/project-history.screen';
export {
  ProjectWorkScreenDef,
  TOPICS_MAX,
} from './projects/see-projects/project-work.screen';
export { ReportPartsScreenDef } from './projects/see-projects/report-parts.screen';
export { SeeProjectsStoryDef } from './projects/see-projects/see-projects.story';
export type { SummaryBlockers } from './projects/see-projects/summary-blockers.fields';
export { TaskCardScreenDef } from './projects/see-projects/task-card.screen';
export { WaitingDeedsScreenDef } from './projects/see-projects/waiting-deeds.screen';
export type {
  WeekReport,
  WeekRow,
} from './projects/see-projects/week-report.fields';
export { WeekReportNotificationDef } from './projects/see-projects/week-report.notification';
export { WeekReportsScreenDef } from './projects/see-projects/week-reports.screen';
export { type DayPoint, parseDays } from './projects/shared/days-text';
export { GoalCardScreenDef } from './projects/shared/goal-card.screen';
export { USUAL_WORDS } from './projects/shared/goal-decision.fields';
export { GoalListScreenDef } from './projects/shared/goal-list.screen';
export { GoalOptionsScreenDef } from './projects/shared/goal-options.screen';
export {
  GOAL_STEPS,
  SPANS,
  type SpanName,
  WEEK_WORDS,
  YOURS_TO_ACCEPT,
} from './projects/shared/goal-steps.const';
export { ProjectCardScreenDef } from './projects/shared/project-card.screen';
export { ProjectListScreenDef } from './projects/shared/project-list.screen';
export { ProjectMoreScreenDef } from './projects/shared/project-more.screen';
export { ProjectOptionsScreenDef } from './projects/shared/project-options.screen';
export { SummaryTimesScreenDef } from './projects/shared/summary-times.screen';
export {
  TASK_CLOSED,
  TASK_ENDS,
  TASK_TURN,
} from './projects/shared/task-words.const';
export { parseHour, parseWeekTime } from './projects/shared/week-time-text';
export { DiscussOrderStoryDef } from './reception/discuss-order/discuss-order.story';
export { CompanyRecordScreenDef } from './reception/edit-texts/company-record.screen';
export { EditTextsStoryDef } from './reception/edit-texts/edit-texts.story';
export { TextListScreenDef } from './reception/edit-texts/text-list.screen';
export { TextPartScreenDef } from './reception/edit-texts/text-part.screen';
export { AboutCompanyScreenDef } from './reception/meet-company/about-company.screen';
export { HelpScreenDef } from './reception/meet-company/help.screen';
export { HowWeWorkScreenDef } from './reception/meet-company/how-we-work.screen';
export { LeaderScreenDef } from './reception/meet-company/leader.screen';
export { LobbyScreenDef } from './reception/meet-company/lobby.screen';
export { MeetCompanyStoryDef } from './reception/meet-company/meet-company.story';
export { WelcomeScreenDef } from './reception/meet-company/welcome.screen';
export { WorkContactScreenDef } from './reception/meet-company/work-contact.screen';
export { WorkWithUsScreenDef } from './reception/meet-company/work-with-us.screen';
export { ReceptionUiModuleDef } from './reception/reception.ui-module';
export { CompanyCard, NAMES_MAX } from './reception/shared/company-card';
export { ContactPage } from './reception/shared/contact-page';
export { HaveTaskScreenDef } from './reception/shared/have-task.screen';
export { OrderContactScreenDef } from './reception/shared/order-contact.screen';
export { U7DevUiSetDef } from './u7-dev-ui.set';
// gen:exports
