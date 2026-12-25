import {
  GetCompanyTextsUcDef,
  STARTING_INVITATION,
} from '@u7-dev/domain/company/contract';
import type { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import type { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import type { ContactPage } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import type { ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';
import { leaderNick } from './leader-nick';
import { readCompany } from './read-company';
import { type ContactPart, nickBelow } from './starting-contacts';

/** Чтение, которому открыты компания, люди и тексты. */
export type PageRead = ReadPort<{
  readonly reads: readonly [
    typeof GetPolisUcDef,
    typeof GetUsersByIdsUcDef,
    typeof GetCompanyTextsUcDef,
  ];
}>;

/** Начальное приглашение говорит от имени первого руководителя, другому оно чужое. */
const foreign = (text: string | undefined, name: string | undefined) =>
  text === STARTING_INVITATION &&
  (name === undefined || !text.includes(`Я ${name},`));

/**
 * Страница с контактами. Человек написал свой текст — показываем его как есть;
 * нет — начальный и под ним ник нынешнего руководителя.
 */
export const contactPage = async (
  company: OwnCompany,
  read: PageRead,
  part: ContactPart,
): Promise<Result<ContactPage, DomainError>> => {
  const { polisId: companyId } = company;
  const texts = await read(GetCompanyTextsUcDef, { companyId });
  if (!texts.ok) return texts;
  const { [part]: text } = texts.value;
  const shown = text === undefined ? {} : { text };
  if (!nickBelow(part, text)) return ok({ ...shown, contact: 'inText' });

  const polis = await readCompany(company, read);
  if (polis === undefined) return ok({ ...shown, contact: 'none' });
  const { personId, name } = polis.leader;
  const nick = await leaderNick(company, read, personId);
  return ok({
    ...(foreign(text, name) ? {} : shown),
    ...(name === undefined ? {} : { leader: name }),
    ...(nick === undefined ? { contact: 'none' } : { contact: 'nick', nick }),
  });
};
