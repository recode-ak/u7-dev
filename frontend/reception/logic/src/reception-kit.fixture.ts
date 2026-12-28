import {
  GetCompanyTextsUcDef,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { ProjectsUiModuleDef, U7DevUiSetDef } from '@u7-dev/ui';
import { type OutputOf, ok } from 'dmg-core';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { AppCodeLoaders } from 'dmg-ui';
import { ForeignCodes } from 'dmg-ui/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { ReportsUiModuleDef, TasksUiModuleDef } from 'open-polis/tasks-ui';
import { receptionCodes } from './reception-codes';

export const POLIS_ID = testUuid('u7-dev');
export const LEADER = testUuid('leader');
export const MEMBER = testUuid('member');
export const OUTSIDER = testUuid('outsider');

const SINCE = Date.UTC(2026, 11, 24);

/** Ответ `getPolis`: руководитель и ещё двое, у одного голос. */
export const COMPANY: OutputOf<typeof GetPolisUcDef> = {
  polisId: POLIS_ID,
  name: 'u7-dev',
  kind: 'company',
  inside: [],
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

/** Ответ `getCompanyTexts` постороннему: руководитель написал о себе, контакты — начальные. */
export const TEXTS: OutputOf<typeof GetCompanyTextsUcDef> = {
  ...STARTING_TEXTS,
  invitation: 'Я Нурболат',
  restorable: ['order'],
  canEdit: false,
};

/** Коды раздела на заглушках: open-polis отвечает `COMPANY`, модуль `company` —
 * `TEXTS`, журнал — в памяти. */
export const receptionKit = () => {
  const logger = new MemoryLogger();
  const codes = receptionCodes({
    polisId: POLIS_ID,
    logger,
  });
  const kit = new RuntimeKit(
    AppCodeLoaders.ofSet(U7DevUiSetDef, [
      codes,
      ForeignCodes.of(ProjectsUiModuleDef),
      ForeignCodes.of(TasksUiModuleDef),
      ForeignCodes.of(ReportsUiModuleDef),
    ]),
  );
  kit.ucs.answer(GetPolisUcDef, ok(COMPANY));
  kit.ucs.answer(GetCompanyTextsUcDef, ok(TEXTS));
  return { kit, logger };
};

/** Субъект беседы. */
export const subjectOf = (uuid: string, name?: string) => ({
  uuid,
  ...(name === undefined ? {} : { name }),
  hasRole: () => false,
});
