<!-- dmg-core docs gen — не править -->

# Старт

Вид: Экран (`screen`) · id: `u7DevUi/reception/welcome`

Приветствие по имени, чей это бот и вход в разделы.

Код: `platform/ui/src/reception/meet-company/welcome.screen.ts`, `frontend/reception/logic/src/meet-company/welcome.scode.ts`, `frontend/reception/chat/src/meet-company/welcome.view.ts`

## Связи

- → Читает UC: [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль)
- ← Открывает экран: [В начало](../../index.md#u7DevBot/enter-start)
- ← Вход: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Включает: [Знакомство с компанией](meetCompany.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="authored"></a>Я поручил `u7DevUi/reception/welcome/authored` | Задачи, которые я поставил другим, и что с ними стало. |  | → Ведёт на экран: [Я поручил](../polisTasks/authoredTasks.md) |
| <a id="done"></a>Сделано мной `u7DevUi/reception/welcome/done` | Что я сделал без поручения, и новая запись. |  | → Ведёт на экран: [Сделано мной](../polisReports/myReports.md) |
| <a id="help"></a>Помощь `u7DevUi/reception/welcome/help` | Как пользоваться ботом и что он хранит о человеке. |  | → Ведёт на экран: [Помощь](help.md) |
| <a id="lobby"></a>Приёмная `u7DevUi/reception/welcome/lobby` | Всё о компании: страницы для заказчика и для специалиста. |  | → Ведёт на экран: [Приёмная](lobby.md) |
| <a id="projects"></a>Проекты `u7DevUi/reception/welcome/projects` | Чем компания занята и что уже сделано. |  | → Ведёт на экран: [Проект](../projects/projectCard.md) |
| <a id="tasks"></a>На мне `u7DevUi/reception/welcome/tasks` | Задачи, которые делать мне или можно взять. |  | → Ведёт на экран: [На мне](../polisTasks/myTasks.md) |

## Свойства

- `examples`: ours, newcomer, bareCompany, companySilent, nameless, unrecognized, allSilent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `recognized` | boolean | да | Человека узнали; нет — о записи ни слова |
| `ours` | boolean | да | Состоит ли человек в компании или этого не узнать: ему задачи и записи |
| `name` | string | нет | Имя для приветствия; нет — человек не назвался |
| `company` | object (поля — в Def, отпечаток 06da) | нет | Имя и описание компании; нет — сейчас не прочитать |
