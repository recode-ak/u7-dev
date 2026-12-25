import type { Logger } from 'dmg-core/app';

/** Что раздел узнаёт о компании не из чтения: даёт раннер. */
export type OwnCompany = {
  /** Uuid нашей компании: в open-polis и в модуле `company` он один. */
  readonly polisId: string;
  readonly logger: Pick<Logger, 'error'>;
};
