<!-- dmg-core docs gen — не править -->

# Помощь

Вид: Экран (`screen`) · id: `u7DevUi/reception/help`

Что умеет бот, как им пользоваться, что он хранит о человеке и кого спросить.

Код: `platform/ui/src/reception/meet-company/help.screen.ts`, `frontend/reception/logic/src/meet-company/help.scode.ts`, `frontend/reception/chat/src/meet-company/help.view.ts`

## Связи

- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Помощь](welcome.md#help)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="leader"></a>Руководитель `u7DevUi/reception/help/leader` | Кто ответит и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

_Полей нет._
