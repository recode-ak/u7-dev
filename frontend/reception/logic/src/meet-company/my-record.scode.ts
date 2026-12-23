import {
  GetUsersByIdsUcDef,
  UserModuleDef,
} from '@u7-dev/domain/user/contract';
import type { AppUser } from '@u7-dev/kernel';
import type { MyRecordScreenDef } from '@u7-dev/ui';
import { CoreErrors, type DomainError, ok, type Result } from 'dmg-core';
import { type DataOf, type LoadContext, ScreenCode } from 'dmg-ui';
import { companyFacts } from '../shared/company-facts';
import type { OwnCompany } from '../shared/company-facts.types';

type Screen = typeof MyRecordScreenDef;

/**
 * Код «Что обо мне записано»: своя запись из open-users — uuid берётся у
 * субъекта. Прочитать её нельзя (сервис молчит, запись пропала, человека не
 * узнали) — отказ «позже», а не пустая запись. Компания не прочитана — запись
 * есть, места в компании нет.
 */
export class MyRecordScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override async load({
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const silent = { service: UserModuleDef.name };
    if (subject === undefined)
      return CoreErrors.SERVICE_UNAVAILABLE.err(silent);
    const { uuid } = subject;
    const found = await read(GetUsersByIdsUcDef, { userIds: [uuid] });
    if (!found.ok) return found;
    const [record] = found.value.users;
    if (record === undefined) return CoreErrors.SERVICE_UNAVAILABLE.err(silent);
    const company = await companyFacts(this.company, read, uuid);
    return ok({
      telegramId: record.telegramId,
      since: record.createdAt,
      ...(record.nameSource === 'default' ? {} : { name: record.name }),
      ...(record.nick === undefined ? {} : { nick: record.nick }),
      ...(record.timeZone === undefined ? {} : { timeZone: record.timeZone }),
      ...(company === undefined ? {} : { place: company.place }),
    });
  }
}
