<!-- dmg-core docs gen — не править -->

# О компании

Вид: Экран (`screen`) · id: `u7DevUi/reception/aboutCompany`

Чем занимается компания, кто в ней и как получают голос в общих решениях.

Код: `platform/ui/src/reception/meet-company/about-company.screen.ts`, `frontend/reception/logic/src/meet-company/about-company.scode.ts`, `frontend/reception/chat/src/meet-company/about-company.view.ts`

## Связи

- → Читает UC: [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [О компании](welcome.md#about), [О компании](workWithUs.md#about)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="leader"></a>Руководитель `u7DevUi/reception/aboutCompany/leader` | Приглашение руководителя и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |

## Свойства

- `examples`: alone, crowded, bare, silent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `company` | object (поля — в Def, отпечаток b658) | нет | Компания; нет — сейчас не прочитать |
