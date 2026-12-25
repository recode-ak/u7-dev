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

- `examples`: starting, written, noContacts, another, anotherUnnamed, anotherNoContacts

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | нет | Текст страницы; нет — руководитель о себе не написал |
| `contact` | "inText" \| "nick" \| "none" | да | Где контакты: inText — в самом тексте, nick — ник руководителя под ним, none — ника нет или сейчас не узнать |
| `leader` | string | нет | Имя руководителя; нет — не нужно или неизвестно |
| `nick` | string | нет | Ник в Telegram без @; есть только при contact: nick |
