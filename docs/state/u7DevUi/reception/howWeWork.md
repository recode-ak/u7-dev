<!-- dmg-core docs gen — не править -->

# Как мы работаем

Вид: Экран (`screen`) · id: `u7DevUi/reception/howWeWork`

Работа небольшими частями, оплата и когда договариваются о сумме.

Код: `platform/ui/src/reception/meet-company/how-we-work.screen.ts`, `frontend/reception/logic/src/meet-company/how-we-work.scode.ts`, `frontend/reception/chat/src/meet-company/how-we-work.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Как мы работаем](haveTask.md#howWeWork), [Как мы работаем](lobby.md#howWeWork)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="leader"></a>Руководитель `u7DevUi/reception/howWeWork/leader` | Кто ответит и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |

## Свойства

- `examples`: text

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Текст страницы |
