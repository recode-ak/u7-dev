import {
  type CompanyModuleDef,
  StartProjectUcDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { CreateProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  type Caller,
  type Identified,
  type OutputOf,
  ok,
  type Trace,
} from 'dmg-core';
import { type ParsedInputOf, UseCaseFromDef } from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import { beforeWrite, ofWrite } from '../write-outcome';

type Input = ParsedInputOf<typeof StartProjectUcDef>;
type Loaded = { readonly leaderId: string };
/** Что ответил open-polis: проект уже записан у него. */
type Fetched = { readonly created: OutputOf<typeof CreateProjectUcDef> };

export class StartProjectUc extends UseCaseFromDef<
  typeof StartProjectUcDef,
  CompanyDeps,
  Loaded,
  Identified,
  Fetched
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(StartProjectUcDef, deps, module);
  }

  protected async load(
    { companyId: polisId }: Input,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    // biome-ignore lint/plugin: API-07 — кто координатор, нужно праву
    const polis = await this.call(GetPolisUcDef, { polisId }, caller, trace);
    return polis.ok
      ? ok({ leaderId: polis.value.leader.personId })
      : beforeWrite(polis);
  }

  /** Запись — у open-polis, своей нет; ведёт проект тот, кто завёл. */
  protected override async fetch(
    { companyId: polisId, ...project }: Input,
    _loaded: Loaded,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const created = await this.call(
      CreateProjectUcDef,
      { ...project, polisId, managerId: this.subject(caller).uuid },
      caller,
      trace,
    );
    return created.ok
      ? ok({ created: created.value })
      : ofWrite(created, 'projects');
  }

  protected async execute(_input: Input, { created }: Loaded & Fetched) {
    return ok(created);
  }
}
