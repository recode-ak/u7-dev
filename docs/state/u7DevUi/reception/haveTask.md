<!-- dmg-core docs gen — не править -->

# Хочу заказать

Вид: Экран (`screen`) · id: `u7DevUi/reception/haveTask`

Заказчику: с какими задачами приходят и где узнать остальное.

Код: `platform/ui/src/reception/meet-company/have-task.screen.ts`, `frontend/reception/logic/src/meet-company/have-task.scode.ts`, `frontend/reception/chat/src/meet-company/have-task.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Хочу заказать](lobby.md#task)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>О компании `u7DevUi/reception/haveTask/about` | Чем занимается компания и кто в ней. |  | → Ведёт на экран: [О компании](aboutCompany.md) |
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/haveTask/howWeWork` | Работа частями и оплата. |  | → Ведёт на экран: [Как мы работаем](howWeWork.md) |
| <a id="projects"></a>Проекты `u7DevUi/reception/haveTask/projects` | Чем компания занята сейчас. |  | → Ведёт на экран: [Проект](../projects/projectCard.md) |
| <a id="talkOrder"></a>Обсудить заказ `u7DevUi/reception/haveTask/talkOrder` | Контакты того, кто отвечает за заказы. |  | → Ведёт на экран: [Обсудить заказ](orderContact.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Текст страницы |
