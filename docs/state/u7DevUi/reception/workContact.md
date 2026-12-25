<!-- dmg-core docs gen — не править -->

# Обсудить работу

Вид: Экран (`screen`) · id: `u7DevUi/reception/workContact`

С кем говорить о работе у нас, и как с ним связаться.

Код: `platform/ui/src/reception/meet-company/work-contact.screen.ts`, `frontend/reception/logic/src/meet-company/work-contact.scode.ts`, `frontend/reception/chat/src/meet-company/work-contact.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md), [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль), [Люди по списку uuid](../../u7-dev/user/getUsersByIds.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Обсудить работу](aboutCompany.md#talkWork), [Обсудить работу](help.md#talkWork), [Обсудить работу](howWeWork.md#talkWork), [Обсудить работу](leader.md#talkWork), [Обсудить работу](workWithUs.md#talkWork)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>О компании `u7DevUi/reception/workContact/about` | Чем занимается компания и кто в ней. |  | → Ведёт на экран: [О компании](aboutCompany.md) |

## Свойства

- `examples`: starting, written, noContacts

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
