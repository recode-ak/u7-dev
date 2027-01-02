import type { TaskCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';

type Path = NonNullable<DataOf<typeof TaskCardScreenDef>['path']>;

export const GOAL_SIGN = '🎯';
export const PROJECT_SIGN = '📁';
export const TASK_SIGN = '📌';
const SIGNS = { project: PROJECT_SIGN, goal: GOAL_SIGN } as const;

/** Где стоит дело: по строке на ступень, дальше — само дело. */
export const pathLines = (text: TextBuilder, path: Path = []) => {
  for (const { kind, name } of path) {
    text.text(`${SIGNS[kind]} ${name} ›`).line();
  }
  return text;
};
