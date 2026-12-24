<!-- dmg-core docs gen — не править -->

# Хочу заказать

Вид: Экран (`screen`) · id: `u7DevUi/reception/haveTask`

Заказчику: рассказать о задаче своими словами и чего ждать в ответ.

Код: `platform/ui/src/reception/meet-company/have-task.screen.ts`, `frontend/reception/logic/src/meet-company/have-task.scode.ts`, `frontend/reception/chat/src/meet-company/have-task.view.ts`

## Связи

- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Хочу заказать](leader.md#task), [Хочу заказать](welcome.md#task)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/haveTask/howWeWork` | Работа частями и оплата. |  | → Ведёт на экран: [Как мы работаем](howWeWork.md) |
| <a id="leader"></a>Руководитель `u7DevUi/reception/haveTask/leader` | Кто ответит и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

_Полей нет._
