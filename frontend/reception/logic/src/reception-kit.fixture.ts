import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { U7DevUiSetDef } from '@u7-dev/ui';
import { type OutputOf, ok } from 'dmg-core';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { AppCodeLoaders } from 'dmg-ui';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { receptionCodes } from './reception-codes';

export const POLIS_ID = testUuid('u7-dev');
export const LEADER = testUuid('leader');
export const MEMBER = testUuid('member');
export const PHONE = '+70000000000';
export const OUTSIDER = testUuid('outsider');

const SINCE = Date.UTC(2026, 11, 24);

/** Ответ `getPolis`: руководитель и ещё двое, у одного голос. */
export const COMPANY: OutputOf<typeof GetPolisUcDef> = {
  polisId: POLIS_ID,
  name: 'u7-dev',
  description: { text: 'Делаем приложения', since: SINCE },
  since: SINCE,
  leader: { personId: LEADER, name: 'Нурболат' },
  voicePath: { text: 'Сделать дело', since: SINCE },
  members: [
    {
      person: { personId: LEADER, name: 'Нурболат' },
      since: SINCE,
      voice: true,
      voiceSince: SINCE,
    },
    {
      person: { personId: MEMBER, name: 'Нурлан' },
      since: SINCE,
      voice: false,
    },
    {
      person: { personId: testUuid('third') },
      since: SINCE,
      voice: true,
      voiceSince: SINCE,
    },
  ],
};

/** Коды раздела на заглушках: open-polis отвечает `COMPANY`, журнал — в памяти. */
export const receptionKit = () => {
  const logger = new MemoryLogger();
  const codes = receptionCodes({
    polisId: POLIS_ID,
    invitationAuthorId: LEADER,
    invitationPhone: PHONE,
    logger,
  });
  const kit = new RuntimeKit(AppCodeLoaders.ofSet(U7DevUiSetDef, [codes]));
  kit.ucs.answer(GetPolisUcDef, ok(COMPANY));
  return { kit, logger };
};

/** Субъект беседы. */
export const subjectOf = (uuid: string, name?: string) => ({
  uuid,
  ...(name === undefined ? {} : { name }),
  hasRole: () => false,
});
