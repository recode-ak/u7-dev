import {
  type CompanyPart,
  STARTING_INVITATION,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';

/** Страницы с контактами и то, что на них стоит до первой правки. */
const STARTING = {
  invitation: STARTING_INVITATION,
  orderContact: STARTING_TEXTS.orderContact,
  workContact: STARTING_TEXTS.workContact,
} as const;

export type ContactPart = keyof typeof STARTING;

const isContact = (part: CompanyPart): part is ContactPart =>
  Object.hasOwn(STARTING, part);

/**
 * Ставит ли бот под текстом ник руководителя: да, пока человек не написал
 * своего. В своём тексте контакты он пишет сам.
 */
export const nickBelow = (
  part: CompanyPart,
  text: string | undefined,
): boolean =>
  isContact(part) && (text === undefined || text === STARTING[part]);
