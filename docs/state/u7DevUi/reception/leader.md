<!-- dmg-core docs gen — не править -->

# Руководитель

Вид: Экран (`screen`) · id: `u7DevUi/reception/leader`

Кто руководит компанией, его приглашение и как ему написать.

Код: `platform/ui/src/reception/meet-company/leader.screen.ts`, `frontend/reception/logic/src/meet-company/leader.scode.ts`, `frontend/reception/chat/src/meet-company/leader.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md), [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль), [Люди по списку uuid](../../u7-dev/user/getUsersByIds.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Руководитель](aboutCompany.md#leader), [Руководитель](lobby.md#leader)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="talkOrder"></a>Обсудить заказ `u7DevUi/reception/leader/talkOrder` | Контакты того, кто отвечает за заказы. |  | → Ведёт на экран: [Обсудить заказ](orderContact.md) |
| <a id="talkWork"></a>Обсудить работу `u7DevUi/reception/leader/talkWork` | Контакты того, кто отвечает за работу у нас. |  | → Ведёт на экран: [Обсудить работу](workContact.md) |

## Свойства

- `examples`: author, noNick, noPhone, silent, silentPhone, another, anotherUnnamed, anotherNoNick, anotherLater

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `invitation` | string | нет | Приглашение руководителя; нет — не написал |
| `leader` | string | нет | Имя руководителя; нет — имя неизвестно |
| `contact` | "open" \| "noNick" \| "later" | да | Можно ли написать: open — да, noNick — у руководителя нет ника, later — сейчас не узнать |
| `nick` | string | нет | Ник в Telegram без @; нет — написать нельзя |
| `phone` | string | нет | Телефон руководителя; нет — не показываем |
| `replyTime` | string | нет | Как скоро отвечает; нет — не обещаем |
