<!-- dmg-core docs gen — не править -->

# Хочу заказать

Вид: Экран (`screen`) · id: `u7DevUi/reception/haveTask`

Заказчику: рассказать о задаче своими словами и написать руководителю.

Код: `platform/ui/src/reception/meet-company/have-task.screen.ts`, `frontend/reception/logic/src/meet-company/have-task.scode.ts`, `frontend/reception/chat/src/meet-company/have-task.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md), [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль), [Люди по списку uuid](../../u7-dev/user/getUsersByIds.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Хочу заказать](lobby.md#task)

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

- `examples`: text, noPhone, noNick, silent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Текст страницы |
| `nick` | string | нет | Ник руководителя без @; нет — сейчас не написать |
| `phone` | string | нет | Телефон руководителя; нет — не показываем |
