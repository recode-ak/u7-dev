import type { AppUser } from '@u7-dev/kernel';
import { CoreErrors, ok, type PersonCaller, type Result } from 'dmg-core';
import type { DelegationClaim, DelegationDenied, Trace } from 'dmg-core/app';
import type { UsersUnavailable, Visitors } from 'open-users/connect';
import type { CallerResolver } from './app.types';

/**
 * Резолвер `Caller` (D-50): кого сервис людей знает, тот `UserCaller`,
 * прочие — гости. Заявка на делегирование — всегда `DELEGATION_DENIED`
 * `disabled`.
 */
export class AppCallerResolver implements CallerResolver {
  constructor(private readonly visitors: Visitors<AppUser>) {}

  async resolve(
    uuid: string | undefined,
    trace: Trace,
    claim?: DelegationClaim,
  ): Promise<
    Result<PersonCaller<AppUser>, DelegationDenied | UsersUnavailable>
  > {
    if (claim) return CoreErrors.DELEGATION_DENIED.err({ reason: 'disabled' });
    const res = await this.visitors.byId(uuid, trace);
    return res.ok ? ok(res.value.caller) : res;
  }
}
