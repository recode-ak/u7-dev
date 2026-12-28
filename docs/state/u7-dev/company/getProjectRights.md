<!-- dmg-core docs gen — не править -->

# Права на проекты

Вид: UC (`useCase`) · id: `u7-dev/company/getProjectRights` · открыт человеку

Что вызывающему можно делать с проектами компании и сотрудник ли он. Чего open-polis не дал узнать, того в ответе нет.

Код: `platform/domain/src/company/company/uc/get-project-rights.uc.ts`, `backend/company/src/company/uc/get-project-rights.uc.ts`

## Связи

- → Вызывает UC: [Полис](../polis/getPolis.md) (внешний модуль), [Проект](../projects/getProject.md) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Читает UC: [Принять стадию](../../u7DevUi/projects/index.md#acceptStageTask), [Что меняем?](../../u7DevUi/projects/editProject.md), [Новый проект](../../u7DevUi/projects/newProject.md), [Проект](../../u7DevUi/projects/projectCard.md), [Проекты](../../u7DevUi/projects/projectList.md), [Стадия](../../u7DevUi/projects/stageCard.md)

## Свойства

- `type`: query
- `callers`: guest, user, system
- `policy`: без ограничений

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `projectId` | string (uuid) | нет | О каком проекте речь; нет — только можно ли завести |

### `output`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `isMember` | boolean | нет | Состоит ли в компании или руководит ею; нет — не узнали |
| `canStart` | boolean | нет | Может ли заводить проекты; нет — не узнали |
| `canEdit` | boolean | нет | Может ли менять этот проект; закрытый — никто; нет — не узнали |
| `canAccept` | boolean | нет | Может ли принимать и возвращать стадии этого проекта; закрытый — никто; нет — не узнали |
