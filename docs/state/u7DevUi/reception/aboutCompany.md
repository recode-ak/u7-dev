<!-- dmg-core docs gen — не править -->

# О компании

Вид: Экран (`screen`) · id: `u7DevUi/reception/aboutCompany`

Чем занимается компания, кто в ней и как получают голос в общих решениях.

Код: `platform/ui/src/reception/meet-company/about-company.screen.ts`, `frontend/reception/logic/src/meet-company/about-company.scode.ts`, `frontend/reception/chat/src/meet-company/about-company.view.ts`

## Связи

- → Читает UC: [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [О компании](haveTask.md#about), [О компании](howWeWork.md#about), [О компании](lobby.md#about), [О компании](workContact.md#about), [О компании](workWithUs.md#about)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 5 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/aboutCompany/howWeWork` | Работа частями и оплата. |  | → Ведёт на экран: [Как мы работаем](howWeWork.md) |
| <a id="leader"></a>Руководитель `u7DevUi/reception/aboutCompany/leader` | Кто руководит и как с ним связаться. |  | → Ведёт на экран: [Руководитель](leader.md) |
| <a id="projects"></a>Проекты `u7DevUi/reception/aboutCompany/projects` | Чем компания занята сейчас. |  | → Ведёт на экран: [Проект](../projects/projectCard.md) |
| <a id="talkOrder"></a>Обсудить заказ `u7DevUi/reception/aboutCompany/talkOrder` | Контакты того, кто отвечает за заказы. |  | → Ведёт на экран: [Обсудить заказ](orderContact.md) |
| <a id="talkWork"></a>Обсудить работу `u7DevUi/reception/aboutCompany/talkWork` | Контакты того, кто отвечает за работу у нас. |  | → Ведёт на экран: [Обсудить работу](workContact.md) |

## Свойства

- `examples`: alone, crowded, bare, silent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `company` | object (поля — в Def, отпечаток b658) | нет | Компания; нет — сейчас не прочитать |
