// API домена модуля company для своего пакета реализации (включая контракт).

export {
  CompanyAr,
  CompanyArDef,
  type CreateCompany,
} from './company/company.ar';
export { CompanyEvents } from './company/company.events';
export {
  type CompanyCtx,
  CompanyPolicy,
  type CompanyProjectCtx,
  type CompanyStageCtx,
} from './company/company.policy';
export * from './contract';
// gen:exports
