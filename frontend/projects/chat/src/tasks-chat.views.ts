import { tasksChatViews as fromPolis } from 'open-polis/tasks-ui';
import { MyTasksView } from './stage-tasks/my-tasks';

/** Экраны задач open-polis; «Мои задачи» — в нашем виде. */
export const tasksChatViews = fromPolis.over([MyTasksView]);
