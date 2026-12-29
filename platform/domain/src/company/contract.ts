/**
 * Контракт модуля company (D-45) — вход для остального кода: паспорт модуля,
 * Def внешних операций, события и ошибки. Ar, Policy, DCS/DQS, ArDef и
 * схемы entity сюда не входят.
 */

/** Кто: экраны «Приёмной». Зачем: показать и править тексты. */
export { CompanyErrors } from './company/company.errors';
/** Кто: уведомление «Итог дня». Зачем: повод написать организатору. */
export { CompanyEvents } from './company/company.events';
export { CompanyPart, CompanyRecord } from './company/company.parts';
export { CompanyText } from './company/company.state';
/** Кто: карточки задач в «Проектах». Зачем: карточку находят по виду задачи. */
export { GoalTaskKind } from './company/goal-tasks';
/** Кто: сборка — подпись вызовов. Зачем: имя одно с тем, по которому ищем свои задачи. */
export { OUR_APP } from './company/our-app.const';
/** Кто: примеры экранов. Зачем: тексты страниц до первой правки. */
export {
  STARTING_INVITATION,
  STARTING_TEXTS,
} from './company/starting-texts.const';
/** Кто: карточка цели в «Проектах». Зачем: принять или вернуть. */
export { AcceptGoalUcDef } from './company/uc/accept-goal.uc';
/** Кто: экран «Изменить» в «Проектах». Зачем: правка проекта. */
export { EditProjectUcDef } from './company/uc/edit-project.uc';
/** Кто: экран записи о компании. Зачем: описание и слова о Голосе. */
export { EditRecordUcDef } from './company/uc/edit-record.uc';
export { EditTextUcDef } from './company/uc/edit-text.uc';
export { GetCompanyTextsUcDef } from './company/uc/get-company-texts.uc';
/** Кто: экраны «Проектов». Зачем: завести проект и знать, кому это можно. */
export { GetProjectRightsUcDef } from './company/uc/get-project-rights.uc';
export { RestoreTextUcDef } from './company/uc/restore-text.uc';
export { ReturnGoalUcDef } from './company/uc/return-goal.uc';
export { StartProjectUcDef } from './company/uc/start-project.uc';
/** Кто: сборка приложения и `dependsOn` других модулей. Зачем: паспорт модуля. */
export { CompanyModuleDef } from './company.module';
