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
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>О компании `u7DevUi/reception/workWithUs/about` | Кто в компании и как здесь получают голос. |  | → Ведёт на экран: [О компании](aboutCompany.md) |
| <a id="leader"></a>Руководитель `u7DevUi/reception/workWithUs/leader` | Кто ответит и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Текст страницы |
