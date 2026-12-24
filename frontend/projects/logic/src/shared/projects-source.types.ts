import type { Clock, Logger } from 'dmg-core/app';

/** Что раздел узнаёт не из чтения: даёт раннер. */
export type ProjectsSource = {
  /** Uuid нашей компании в open-polis. */
  readonly polisId: string;
  /** Который час: от него считают вчера и неделю. */
  readonly clock: Clock;
  readonly logger: Pick<Logger, 'error'>;
};
