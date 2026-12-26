import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { StageCardScreenDef, type StageListScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import type { ProjectsSource } from './projects-source.types';
import { stagesInOrder } from './stages-in-order';

type Screen = typeof StageListScreenDef;

const STATES = {
  next: 'впереди',
  started: 'в работе',
  submitted: 'ждёт приёмки',
  accepted: 'принята',
} as const;

/** Проект закрыт: ждать и работать уже некому. */
const LEFT = {
  next: 'не начата',
  started: 'не закончена',
  submitted: 'не принята',
  accepted: 'принята',
} as const;

/** Длиннее кнопка обрезает сама, а вместе с концом строки — и состояние. */
const LINE = 64;

/** Номер, имя и состояние; не помещаются — короче становится имя. */
const lineOf = (stage: number, name: string, state: string) => {
  const room = LINE - `${stage}.  — ${state}`.length;
  const short =
    name.length <= room
      ? name
      : `${name
          .slice(0, room - 1)
          .replace(/[\uD800-\uDBFF]$/, '')
          .trimEnd()}…`;
  return `${stage}. ${short} — ${state}`;
};

/** Код «Всех стадий»: номер — по плану, место — по выбранному порядку. */
export class StageListScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    open: {
      done: ({ params, input }) =>
        StageCardScreenDef.at({ ...params, stage: input.stage }),
    },
  };

  override async load({
    params: { projectId, order },
    read,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const project = answered(
      this.source,
      'проект',
      await read(GetProjectUcDef, { projectId }),
    );
    if (project === undefined) return ok({ stages: [] });
    const states = project.state === 'open' ? STATES : LEFT;
    return ok({
      project: project.name,
      stages: stagesInOrder(project.stages, order).map(
        ({ stage, name, state }) => ({
          stage,
          line: lineOf(stage, name, states[state]),
        }),
      ),
    });
  }
}
