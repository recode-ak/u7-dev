<!-- dmg-core docs gen — не править -->

# История изменений

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectHistory`

Записи проекта или цели: день, кто, что изменилось и почему.

Код: `platform/ui/src/projects/see-projects/project-history.screen.ts`, `frontend/projects/logic/src/see-projects/project-history.scode.ts`, `frontend/projects/chat/src/see-projects/project-history.view.ts`

## Связи

- → Читает UC: [История](../../u7-dev/history/getHistory.md) (внешний модуль), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [История](goalCard.md#history), [« Пред.](projectHistory.md#newer), [След. »](projectHistory.md#older), [История](projectMore.md#history)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="newer"></a>« Пред. `u7DevUi/projects/projectHistory/newer` | Записи новее этих. |  | → Ведёт на экран: [История изменений](projectHistory.md) |
| <a id="older"></a>След. » `u7DevUi/projects/projectHistory/older` | Записи старше этих. |  | → Ведёт на экран: [История изменений](projectHistory.md) |

## Свойства

- `examples`: agreement, goal, byAgent, goalClosed, parts, wordy, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | да | Идентификатор проекта или цели |
| `page` | integer | нет | Какая страница; нет — первая, самая новая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта или цели; нет — не прочитать |
| `page` | integer | да | Какая страница открыта |
| `more` | boolean | да | Есть ли записи старше |
| `entries` | object[] (поля — в Def, отпечаток af96) | нет | Записи от новых к старым; нет — не прочитать |
