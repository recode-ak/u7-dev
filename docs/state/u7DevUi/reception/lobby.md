<!-- dmg-core docs gen — не править -->

# Приёмная

Вид: Экран (`screen`) · id: `u7DevUi/reception/lobby`

С чего начать заказчику и тому, кто ищет работу.

Код: `platform/ui/src/reception/meet-company/lobby.screen.ts`, `frontend/reception/logic/src/meet-company/lobby.scode.ts`, `frontend/reception/chat/src/meet-company/lobby.view.ts`

## Связи

- → Читает UC: [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Приёмная](welcome.md#lobby)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 7 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>О компании `u7DevUi/reception/lobby/about` | Чем занимается компания, кто в ней и как получают голос. |  | → Ведёт на экран: [О компании](aboutCompany.md) |
| <a id="editTexts"></a>Править тексты `u7DevUi/reception/lobby/editTexts` | Только руководителю: поменять слова бота о компании. |  | → Ведёт на экран: [Править тексты](textList.md) |
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/lobby/howWeWork` | Работа частями и оплата. |  | → Ведёт на экран: [Как мы работаем](howWeWork.md) |
| <a id="leader"></a>Руководитель `u7DevUi/reception/lobby/leader` | Приглашение руководителя и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |
| <a id="projects"></a>Проекты `u7DevUi/reception/lobby/projects` | Чем компания занята сейчас. |  | → Ведёт на экран: [Проект](../projects/projectCard.md) |
| <a id="task"></a>Хочу заказать `u7DevUi/reception/lobby/task` | Тому, кому нужна работа компании. |  | → Ведёт на экран: [Хочу заказать](haveTask.md) |
| <a id="work"></a>Работать у нас `u7DevUi/reception/lobby/work` | Тому, кто хочет работать в компании. |  | → Ведёт на экран: [Работать у нас](workWithUs.md) |

## Свойства

- `examples`: visitor, leader

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canEdit` | boolean | да | Руководитель ли это: ему — правка текстов |
