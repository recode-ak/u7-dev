<!-- dmg-core docs gen — не править -->

# События — [Проекты (open-polis)](index.md) (внешний модуль)

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="project/completed"></a>Проект выполнен `u7-dev/projects/project/completed` | Руководитель закрыл проект: приняты все стадии плана. Закрытый не открывается, репозитории свободны. | name: projects.project.completed; payload: { projectId: string (uuid) — Идентификатор проекта } |  |
| <a id="project/stageAccepted"></a>Стадия принята `u7-dev/projects/project/stageAccepted` | Руководитель принял сданную стадию. Приёмка не откатывается: второй раз о той же стадии события не будет. | name: projects.project.stageAccepted; payload: { projectId: string (uuid) — Идентификатор проекта; stage: integer — Номер стадии в проекте } |  |
| <a id="project/stopped"></a>Проект остановлен `u7-dev/projects/project/stopped` | Руководитель остановил проект; причина — в истории. Закрытый не открывается, репозитории свободны. | name: projects.project.stopped; payload: { projectId: string (uuid) — Идентификатор проекта } |  |
