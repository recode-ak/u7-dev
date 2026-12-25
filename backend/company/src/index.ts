// Вход пакета реализации company для корня сборки (ARC-07, D-52): фабрика
// модуля и репозитории. UC, ER и Job снаружи не видны.
export type { CompanyRepo } from './company/company.repo';
export { type CompanyDeps, createCompanyModule } from './company.module';
export { CompanyJsonRepo } from './infra/company.json-repo';
// gen:exports
