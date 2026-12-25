<!-- dmg-core docs gen — не править -->

# События — [Проекты (open-polis)](index.md) (внешний модуль)

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="project/completed"></a>Проект выполнен `u7-dev/projects/project/completed` | Организатор компании закрыл проект: приняты все стадии плана. Закрытый не открывается. | name: projects.project.completed; payload: { projectId: string (uuid) — Идентификатор проекта } | ← Публикует: [Закрыть проект выполненным](completeProject.md) (внешний модуль) |
| <a id="project/stageAccepted"></a>Стадия принята `u7-dev/projects/project/stageAccepted` | Организатор компании принял сданную стадию. Приёмка не откатывается: второй раз о той же стадии события не будет. | name: projects.project.stageAccepted; payload: { projectId: string (uuid) — Идентификатор проекта; stage: integer — Номер стадии в проекте } | ← Публикует: [Принять стадию](acceptStage.md) (внешний модуль) |
| <a id="project/stopped"></a>Проект остановлен `u7-dev/projects/project/stopped` | Организатор компании остановил проект; причина — в истории. Закрытый не открывается. | name: projects.project.stopped; payload: { projectId: string (uuid) — Идентификатор проекта } | ← Публикует: [Остановить проект](stopProject.md) (внешний модуль) |
