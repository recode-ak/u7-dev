<!-- dmg-core docs gen — не править -->

# История изменений

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectHistory`

Записи проекта: день, кто, что изменилось и почему.

Код: `platform/ui/src/projects/see-projects/project-history.screen.ts`, `frontend/projects/logic/src/see-projects/project-history.scode.ts`, `frontend/projects/chat/src/see-projects/project-history.view.ts`

## Связи

- → Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [История проекта](../../u7-dev/projects/getProjectHistory.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [История изменений](projectCard.md#history), [« Пред.](projectHistory.md#newer), [След. »](projectHistory.md#older)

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

- `examples`: agreement, parts, wordy, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | да | Идентификатор проекта |
| `page` | integer | нет | Какая страница; нет — первая, самая новая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта; нет — не прочитать |
| `page` | integer | да | Какая страница открыта |
| `more` | boolean | да | Есть ли записи старше |
| `entries` | object[] (поля — в Def, отпечаток 76d6) | нет | Записи от новых к старым; нет — не прочитать |
