<!-- dmg-core docs gen — не править -->

# Как мы работаем

Вид: Экран (`screen`) · id: `u7DevUi/reception/howWeWork`

Работа небольшими частями, оплата и когда договариваются о сумме.

Код: `platform/ui/src/reception/meet-company/how-we-work.screen.ts`, `frontend/reception/logic/src/meet-company/how-we-work.scode.ts`, `frontend/reception/chat/src/meet-company/how-we-work.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Как мы работаем](aboutCompany.md#howWeWork), [Как мы работаем](haveTask.md#howWeWork), [Как мы работаем](lobby.md#howWeWork), [Как мы работаем](orderContact.md#howWeWork), [Как мы работаем](workWithUs.md#howWeWork)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 3 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>О компании `u7DevUi/reception/howWeWork/about` | Чем занимается компания и кто в ней. |  | → Ведёт на экран: [О компании](aboutCompany.md) |
| <a id="talkOrder"></a>Обсудить заказ `u7DevUi/reception/howWeWork/talkOrder` | Контакты того, кто отвечает за заказы. |  | → Ведёт на экран: [Обсудить заказ](orderContact.md) |
| <a id="talkWork"></a>Обсудить работу `u7DevUi/reception/howWeWork/talkWork` | Контакты того, кто отвечает за работу у нас. |  | → Ведёт на экран: [Обсудить работу](workContact.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Текст страницы |
