<!-- dmg-core docs gen — не править -->

# Вернуть стадию

Вид: UC (`useCase`) · id: `u7-dev/company/returnStage` · открыт человеку

Принимающий, а не назван — координатор, возвращает сданную стадию с замечанием: она снова в работе. Записывает open-polis, слова видят все.

Код: `platform/domain/src/company/company/uc/return-stage.uc.ts`, `backend/company/src/company/uc/return-stage.uc.ts`

## Связи

- → Вызывает UC: [Полис](../polis/getPolis.md) (внешний модуль), [Проект](../projects/getProject.md) (внешний модуль), [Вернуть стадию](../projects/returnStage.md) (внешний модуль)
- → Отказывает ошибкой: [Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.](errors.md#company/COMPANY_NOT_SENT), [Полиса нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Полис ведёт другое приложение](../polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль), [Принимающий говорит сам](../projects/errors.md#project/PROJECT_ACCEPTOR_DECIDES) (внешний модуль), [Проект закрыт](../projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [У проекта нет заказчика](../projects/errors.md#project/PROJECT_CUSTOMER_ABSENT) (внешний модуль), [Проекта нет](../projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Стадии нет](../projects/errors.md#project/PROJECT_STAGE_NOT_FOUND) (внешний модуль), [Стадия не в том состоянии](../projects/errors.md#project/PROJECT_STAGE_WRONG_STATE) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Вернуть](../../u7DevUi/projects/index.md#acceptStageTask/giveBack), [Вернуть](../../u7DevUi/projects/stageCard.md#giveBack)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canAcceptStage` — Принимающий, а не назван — координатор; отказ: «Решает о стадии тот, кого назвали принимающим; не назвали — координатор.»

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `projectId` | string (uuid) | да | Идентификатор сущности |
| `stage` | integer | да | Номер стадии в проекте |
| `words` | string | да | Что доделать |

### `output`

_Полей нет._
