<!-- dmg-core docs gen — не править -->

# Изменить проект

Вид: UC (`useCase`) · id: `u7-dev/company/editProject` · открыт человеку

Координатор или тот, кто ведёт проект, меняет в нём имя, результат, заказчика или срок; чего не назвать, то прежнее, null снимает заказчика или срок. Записывает open-polis, прежнее остаётся в его истории.

Код: `platform/domain/src/company/company/uc/edit-project.uc.ts`, `backend/company/src/company/uc/edit-project.uc.ts`

## Связи

- → Вызывает UC: [Компания](../polis/getPolis.md) (внешний модуль), [Изменить проект](../projects/changeProject.md) (внешний модуль), [Проект](../projects/getProject.md) (внешний модуль)
- → Отказывает ошибкой: [Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.](errors.md#company/COMPANY_PROJECT_NOT_SENT), [Компании нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Проект закрыт](../projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [Имя занято](../projects/errors.md#project/PROJECT_NAME_TAKEN) (внешний модуль), [Ничего не меняется](../projects/errors.md#project/PROJECT_NOTHING_CHANGED) (внешний модуль), [Проекта нет](../projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Заказчик](../../u7DevUi/projects/editProject.md#customer), [Срок](../../u7DevUi/projects/editProject.md#due), [Имя](../../u7DevUi/projects/editProject.md#name), [Результат](../../u7DevUi/projects/editProject.md#result)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canEditProject` — Координатор проектов или тот, кто ведёт этот проект; отказ: «Менять проект может координатор или тот, кто его ведёт.»

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `projectId` | string (uuid) | да | Идентификатор сущности |
| `name` | string | нет | Новое имя проекта; нет — прежнее |
| `result` | string | нет | Новый результат проекта; нет — прежний |
| `customer` | string \| null | нет | Новый заказчик; null — проект для себя; нет — прежний |
| `due` | string (date) \| null | нет | Новый срок проекта, день в виде ГГГГ-ММ-ДД; null — снять срок; нет — прежний |
| `reason` | string | да | Причина |

### `output`

_Полей нет._
