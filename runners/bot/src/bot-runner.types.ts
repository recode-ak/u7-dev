import type { EnvVars } from '@u7-dev/assembly';
import type { Logger } from 'dmg-core/app';
import type { BotDevMode } from './dev/dev-mode.types';

/** Процесс бота: окружение, вывод и — для теста — адрес Bot API и журнал. */
export type BotRunnerSpec = {
  readonly vars: EnvVars;
  readonly out: (line: string) => void;
  readonly err: (line: string) => void;
  readonly root?: string;
  readonly logger?: Logger;
  /** Dev-режим тестового бота; у живого его нет. */
  readonly dev?: (vars: EnvVars) => BotDevMode;
};
