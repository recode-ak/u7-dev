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
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="talkOrder"></a>Обсудить заказ `u7DevUi/reception/help/talkOrder` | Контакты того, кто отвечает за заказы. |  | → Ведёт на экран: [Обсудить заказ](orderContact.md) |
| <a id="talkWork"></a>Обсудить работу `u7DevUi/reception/help/talkWork` | Контакты того, кто отвечает за работу у нас. |  | → Ведёт на экран: [Обсудить работу](workContact.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

_Полей нет._
