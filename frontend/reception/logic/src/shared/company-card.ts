import { type CompanyCard, NAMES_MAX } from '@u7-dev/ui';
import type { Polis } from './read-company';

/**
 * Компания для страницы «О компании». Члены уходят на экран только именами:
 * ни uuid, ни голосов. Безымянные — в счёте и в «ещё», если кто-то назван.
 */
export const companyCard = ({
  name,
  description,
  leader,
  voicePath,
  members,
}: Polis): CompanyCard => {
  const names = members
    .flatMap(({ person }) => person.name ?? [])
    .slice(0, NAMES_MAX);
  return {
    name,
    ...(description === undefined ? {} : { description: description.text }),
    ...(leader.name === undefined ? {} : { leader: leader.name }),
    ...(voicePath === undefined ? {} : { voicePath: voicePath.text }),
    members: members.length,
    names,
    more: names.length === 0 ? 0 : members.length - names.length,
  };
};
