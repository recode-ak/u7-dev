<!-- dmg-core docs gen — не править -->

# Помощь

Вид: Экран (`screen`) · id: `u7DevUi/reception/help`

Что умеет бот, как им пользоваться, что он хранит о человеке и кого спросить; своим — как работать с задачами.

Код: `platform/ui/src/reception/meet-company/help.screen.ts`, `frontend/reception/logic/src/meet-company/help.scode.ts`, `frontend/reception/chat/src/meet-company/help.view.ts`

## Связи

- → Читает UC: [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль)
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

- `examples`: text, ours

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `ours` | boolean | да | Состоит ли человек в компании или этого не узнать: ему и о задачах |
