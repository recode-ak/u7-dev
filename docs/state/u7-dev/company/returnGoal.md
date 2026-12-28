<!-- dmg-core docs gen — не править -->

# Вернуть цель

Вид: UC (`useCase`) · id: `u7-dev/company/returnGoal` · открыт человеку

Тот, кого назвал open-polis, возвращает сданную цель с замечанием: она снова в работе. Записывает open-polis, слова видят все.

Код: `platform/domain/src/company/company/uc/return-goal.uc.ts`, `backend/company/src/company/uc/return-goal.uc.ts`

## Связи

- → Вызывает UC: [Проект](../projects/getProject.md) (внешний модуль), [Вернуть вложенную цель](../projects/returnGoal.md) (внешний модуль)
- → Отказывает ошибкой: [Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.](errors.md#company/COMPANY_NOT_SENT), [Полиса нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Полис ведёт другое приложение](../polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль), [Принимающий говорит сам](../projects/errors.md#project/PROJECT_ACCEPTOR_DECIDES) (внешний модуль), [Проект закрыт](../projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [У проекта нет заказчика](../projects/errors.md#project/PROJECT_CUSTOMER_ABSENT) (внешний модуль), [Вложенная цель не в том состоянии](../projects/errors.md#project/PROJECT_GOAL_WRONG_STATE) (внешний модуль), [Проекта нет](../projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Цель верхняя](../projects/errors.md#project/PROJECT_NOT_NESTED) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Вернуть](../../u7DevUi/projects/index.md#acceptGoalTask/giveBack), [Вернуть](../../u7DevUi/projects/goalCard.md#giveBack)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canAcceptGoal` — Тот, кому open-polis даёт принять эту цель; отказ: «Решает о цели её принимающий, а не назван — тот, кто ведёт внешнюю.»

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `projectId` | string (uuid) | да | Идентификатор сущности |
| `words` | string | да | Что доделать |

### `output`

_Полей нет._
