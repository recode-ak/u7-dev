import type { ProjectListScreenDef, TaskCardScreenDef } from '@u7-dev/ui';
import type { ParamsOf } from 'dmg-ui';

/** Какими оставили «Дела»: порядок и видны ли закрытые. */
type View = Omit<ParamsOf<typeof ProjectListScreenDef>, 'page'>;
/** То же в адресах, где у целей настройки свои. */
type Carried = Omit<ParamsOf<typeof TaskCardScreenDef>, 'taskId'>;

/** Внутрь проекта — под своими именами. */
export const carried = ({ order, closed }: View): Carried => ({
  ...(order === undefined ? {} : { projectsOrder: order }),
  ...(closed === undefined ? {} : { projectsClosed: closed }),
});

/** Обратно, к проекту и «Делам». */
export const projectsView = ({
  projectsOrder: order,
  projectsClosed: closed,
}: Carried): View => ({
  ...(order === undefined ? {} : { order }),
  ...(closed === undefined ? {} : { closed }),
});
