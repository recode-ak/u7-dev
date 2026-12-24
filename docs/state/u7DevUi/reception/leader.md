<!-- dmg-core docs gen — не править -->

# Руководитель

Вид: Экран (`screen`) · id: `u7DevUi/reception/leader`

Кто руководит компанией, его приглашение и как ему написать.

Код: `platform/ui/src/reception/meet-company/leader.screen.ts`, `frontend/reception/logic/src/meet-company/leader.scode.ts`, `frontend/reception/chat/src/meet-company/leader.view.ts`

## Связи

- → Читает UC: [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль), [Люди по списку uuid](../../u7-dev/user/getUsersByIds.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Руководитель](aboutCompany.md#leader), [Руководитель](haveTask.md#leader), [Руководитель](help.md#leader), [Руководитель](howWeWork.md#leader), [Руководитель](lobby.md#leader), [Руководитель](workWithUs.md#leader)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="task"></a>Хочу заказать `u7DevUi/reception/leader/task` | Тому, кому нужна работа компании. |  | → Ведёт на экран: [Хочу заказать](haveTask.md) |

## Свойства

- `examples`: author, noNick, noPhone, silent, another, anotherUnnamed, anotherNoNick, anotherLater

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `invitation` | boolean | да | Показывать ли приглашение: руководит его автор |
| `leader` | string | нет | Имя руководителя; нет — имя неизвестно |
| `contact` | "open" \| "noNick" \| "later" | да | Можно ли написать: open — да, noNick — у руководителя нет ника, later — сейчас не узнать |
| `nick` | string | нет | Ник в Telegram без @; нет — написать нельзя |
| `phone` | string | нет | Телефон автора приглашения; нет — не показываем |
