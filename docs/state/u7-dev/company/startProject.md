<!-- dmg-core docs gen — не править -->

# Завести проект

Вид: UC (`useCase`) · id: `u7-dev/company/startProject` · открыт человеку

Координатор заводит проект компании в open-polis и ведёт его сам. Своей записи нет: проект хранит open-polis, его сразу видят все.

Код: `platform/domain/src/company/company/uc/start-project.uc.ts`, `backend/company/src/company/uc/start-project.uc.ts`

## Связи

- → Вызывает UC: [Полис](../polis/getPolis.md) (внешний модуль), [Завести проект](../projects/createProject.md) (внешний модуль)
- → Отказывает ошибкой: [Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.](errors.md#company/COMPANY_NOT_SENT), [Полис закрыт](../polis/errors.md#polis/POLIS_CLOSED) (внешний модуль), [Полиса нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Хозяин полиса не назван](../polis/errors.md#polis/POLIS_OWNER_APP_ABSENT) (внешний модуль), [Полис ведёт другое приложение](../polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль), [Это делает человек](../projects/errors.md#project/PROJECT_BY_PERSON_ONLY) (внешний модуль), [Id занят](../projects/errors.md#project/PROJECT_ID_TAKEN) (внешний модуль), [Вести проект может только член полиса](../projects/errors.md#project/PROJECT_MANAGER_NOT_MEMBER) (внешний модуль), [Имя занято](../projects/errors.md#project/PROJECT_NAME_TAKEN) (внешний модуль), [У полиса уже есть проект](../projects/errors.md#project/PROJECT_OWN_POLIS_BUSY) (внешний модуль), [Это не полис-проект](../projects/errors.md#project/PROJECT_OWN_POLIS_WRONG_KIND) (внешний модуль), [Полис проекта стоит не здесь](../projects/errors.md#project/PROJECT_OWN_POLIS_WRONG_PLACE) (внешний модуль)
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
