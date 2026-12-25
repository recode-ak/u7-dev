<!-- dmg-core docs gen — не править -->

# Работать у нас

Вид: Экран (`screen`) · id: `u7DevUi/reception/workWithUs`

Тому, кто ищет работу: нужен ли опыт, как здесь работают и что написать о себе.

Код: `platform/ui/src/reception/meet-company/work-with-us.screen.ts`, `frontend/reception/logic/src/meet-company/work-with-us.scode.ts`, `frontend/reception/chat/src/meet-company/work-with-us.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Работать у нас](lobby.md#work)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>О компании `u7DevUi/reception/workWithUs/about` | Чем занимается компания и кто в ней. |  | → Ведёт на экран: [О компании](aboutCompany.md) |
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/workWithUs/howWeWork` | Работа частями и оплата. |  | → Ведёт на экран: [Как мы работаем](howWeWork.md) |
| <a id="projects"></a>Проекты `u7DevUi/reception/workWithUs/projects` | Чем компания занята сейчас. |  | → Ведёт на экран: [Проект](../projects/projectCard.md) |
| <a id="talkWork"></a>Обсудить работу `u7DevUi/reception/workWithUs/talkWork` | Контакты того, кто отвечает за работу у нас. |  | → Ведёт на экран: [Обсудить работу](workContact.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Текст страницы |
