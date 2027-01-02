<!-- dmg-core docs gen — не править -->

# Ещё о проекте

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectMore`

Заказчик, обещанный результат и срок; отсюда смотрят итоги дней, работы, историю и все цели, меняют проект.

Код: `platform/ui/src/projects/shared/project-more.screen.ts`, `frontend/projects/logic/src/shared/project-more.scode.ts`, `frontend/projects/chat/src/shared/project-more.view.ts`

## Связи

- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Заказчик](editProject.md#customer), [Срок](editProject.md#due), [Срок](editProject.md#dueAgain), [Срок](editProject.md#firstDue), [Имя](editProject.md#name), [Результат](editProject.md#result), [Ещё о проекте](projectCard.md#about)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 7 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="all"></a>Все дела `u7DevUi/projects/projectMore/all` | К списку того, чем занята компания. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="days"></a>Итоги дней `u7DevUi/projects/projectMore/days` | Что сделали за последний день; прежние листают. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="edit"></a>Изменить `u7DevUi/projects/projectMore/edit` | Имя, результат, заказчик или срок; кнопку видит тот, кому можно. |  | → Ведёт на экран: [Что меняем?](editProject.md) |
| <a id="goals"></a>Все цели `u7DevUi/projects/projectMore/goals` | Цели проекта списком, и закрытые тоже. |  | → Ведёт на экран: [Все цели](goalList.md) |
| <a id="history"></a>История `u7DevUi/projects/projectMore/history` | Что меняли в проекте и почему. |  | → Ведёт на экран: [История изменений](projectHistory.md) |
| <a id="toProject"></a>К проекту `u7DevUi/projects/projectMore/toProject` | Карточка этого же проекта. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="work"></a>Работы `u7DevUi/projects/projectMore/work` | Работа по проекту за неделю. |  | → Ведёт на экран: [Работы по датам](projectWork.md) |

## Свойства

- `examples`: mine, others, dueDropped, outside, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `projectId` | string (uuid) | да | Идентификатор проекта |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта; нет — проекта не прочитать |
| `current` | true | нет | Это цель из «Текущих»; нет — проект |
| `customer` | string | нет | Для кого: заказчик, а без него сама компания; нет — проекта не прочитать |
| `result` | string | нет | Что обещали; нет — проекта не прочитать |
| `due` | string | нет | Срок, день словами; нет — его нет |
| `dueMoves` | number | нет | Сколько раз меняли срок; нет — ни разу |
| `hasGoals` | boolean | да | Заводили ли цели, хотя бы и закрытые |
| `canEdit` | boolean | да | Может ли человек менять этот проект |
