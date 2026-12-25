<!-- dmg-core docs gen — не править -->

# Обсудить заказ

Вид: Экран (`screen`) · id: `u7DevUi/reception/orderContact`

С кем говорить о заказе, ник и телефон.

Код: `platform/ui/src/reception/shared/order-contact.screen.ts`, `frontend/reception/logic/src/shared/order-contact.scode.ts`, `frontend/reception/chat/src/shared/order-contact.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md), [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль), [Люди по списку uuid](../../u7-dev/user/getUsersByIds.md) (внешний модуль)
- ← Включает: [Обсудить заказ](discussOrder.md), [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Обсудить заказ](../projects/projectCard.md#talkOrder), [Обсудить заказ](../projects/projectList.md#talkOrder), [Обсудить заказ](aboutCompany.md#talkOrder), [Обсудить заказ](haveTask.md#talkOrder), [Обсудить заказ](help.md#talkOrder), [Обсудить заказ](howWeWork.md#talkOrder), [Обсудить заказ](leader.md#talkOrder)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/orderContact/howWeWork` | Работа частями и оплата. |  | → Ведёт на экран: [Как мы работаем](howWeWork.md) |

## Свойства

- `examples`: contacts, onlyNick, onlyPhone, noContacts

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Кто ответит; нет — имя сейчас не узнать |
| `nick` | string | нет | Ник в Telegram без @; нет — написать нельзя |
| `phone` | string | нет | Телефон; нет — не показываем |
| `replyTime` | string | нет | Как скоро отвечает; нет — не обещаем |
