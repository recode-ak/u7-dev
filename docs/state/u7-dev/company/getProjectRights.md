<!-- dmg-core docs gen — не править -->

# Права на проекты

Вид: UC (`useCase`) · id: `u7-dev/company/getProjectRights` · открыт человеку

Что вызывающему можно делать с проектами компании. open-polis молчит — ничего нельзя.

Код: `platform/domain/src/company/company/uc/get-project-rights.uc.ts`, `backend/company/src/company/uc/get-project-rights.uc.ts`

## Связи

- → Вызывает UC: [Компания](../polis/getPolis.md) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Читает UC: [Новый проект](../../u7DevUi/projects/newProject.md), [Проект](../../u7DevUi/projects/projectCard.md), [Проекты](../../u7DevUi/projects/projectList.md)

## Свойства

- `type`: query
- `callers`: guest, user, system
- `policy`: без ограничений

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |

### `output`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canStart` | boolean | да | Может ли заводить проекты |
