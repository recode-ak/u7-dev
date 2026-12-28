<!-- dmg-core docs gen — не править -->

# Принять цель

Вид: UC (`useCase`) · id: `u7-dev/company/acceptGoal` · открыт человеку

Тот, кого назвал open-polis, принимает сданную цель внутри проекта насовсем: откатить нельзя. Говорит, кто проверил — заказчик или мы сами. Записывает open-polis, слова видят все.

Код: `platform/domain/src/company/company/uc/accept-goal.uc.ts`, `backend/company/src/company/uc/accept-goal.uc.ts`

## Связи

- → Вызывает UC: [Принять вложенную цель](../projects/acceptGoal.md) (внешний модуль), [Проект](../projects/getProject.md) (внешний модуль)
- → Отказывает ошибкой: [Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.](errors.md#company/COMPANY_NOT_SENT), [Полиса нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Полис ведёт другое приложение](../polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль), [Принимающий говорит сам](../projects/errors.md#project/PROJECT_ACCEPTOR_DECIDES) (внешний модуль), [Проект закрыт](../projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [У проекта нет заказчика](../projects/errors.md#project/PROJECT_CUSTOMER_ABSENT) (внешний модуль), [Вложенная цель не в том состоянии](../projects/errors.md#project/PROJECT_GOAL_WRONG_STATE) (внешний модуль), [Внутри дела ещё открыто](../projects/errors.md#project/PROJECT_INSIDE_OPEN) (внешний модуль), [Проекта нет](../projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Цель верхняя](../projects/errors.md#project/PROJECT_NOT_NESTED) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Принять](../../u7DevUi/projects/index.md#acceptGoalTask/accept), [Принять](../../u7DevUi/projects/index.md#acceptGoalTask/acceptOrdered), [Принять](../../u7DevUi/projects/goalCard.md#accept), [Принять](../../u7DevUi/projects/goalCard.md#acceptOrdered)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canAcceptGoal` — Тот, кому open-polis даёт принять эту цель; отказ: «Решает о цели её принимающий, а не назван — тот, кто ведёт внешнюю.»

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `projectId` | string (uuid) | да | Идентификатор сущности |
| `words` | string | да | Слова приёмки |
| `basis` | "customer" \| "own" | да | Как приняли: customer — со слов заказчика, own — проверили сами. Говорит принявший, система не проверяет |

### `output`

_Полей нет._
