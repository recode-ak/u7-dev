<!-- dmg-core docs gen — не править -->

# Завести проект

Вид: UC (`useCase`) · id: `u7-dev/company/startProject` · открыт человеку

Координатор заводит проект компании в open-polis и ведёт его сам. Своей записи нет: проект хранит open-polis, его сразу видят все.

Код: `platform/domain/src/company/company/uc/start-project.uc.ts`, `backend/company/src/company/uc/start-project.uc.ts`

## Связи

- → Вызывает UC: [Компания](../polis/getPolis.md) (внешний модуль), [Завести проект](../projects/createProject.md) (внешний модуль)
- → Отказывает ошибкой: [Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.](errors.md#company/COMPANY_PROJECT_NOT_SENT), [Компании нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Вести проект может только член компании](../projects/errors.md#project/PROJECT_MANAGER_NOT_MEMBER) (внешний модуль), [Имя занято](../projects/errors.md#project/PROJECT_NAME_TAKEN) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Начать](../../u7DevUi/projects/newProject.md#start)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canStartProject` — Координатор проектов; отказ: «Заводить проекты может только координатор.»

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `name` | string | да | Имя проекта |
| `result` | string | да | Результат проекта |
| `customer` | string | нет | Заказчик, как его назвали; нет — проект для себя |
| `due` | string (date) | нет | Срок, день в виде ГГГГ-ММ-ДД; нет — не назван |

### `output`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | да | Идентификатор сущности |
