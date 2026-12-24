<!-- dmg-core docs gen — не править -->

# Ошибки — [Полис (open-polis)](index.md) (внешний модуль)

Связь «Перехватывает ошибку» — у экрана или действия уведомления свой ответ на этот отказ; без неё человек видит текст ошибки. Граф не знает доступности действий: отказ без перехвата может до человека не дойти — действие скрыто или недоступно (код экрана).

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="polis/POLIS_ALREADY_MEMBER"></a>Уже член компании `u7-dev/polis/polis/POLIS_ALREADY_MEMBER` | Человек уже член компании: принять его ещё раз нельзя. | kind: conflict |  |
| <a id="polis/POLIS_BASIS_ABSENT"></a>У этой записи нет основания `u7-dev/polis/polis/POLIS_BASIS_ABSENT` | Исправлять нечего: основание есть у приёма, голоса и исключения, у выхода — если причина названа. | kind: conflict |  |
| <a id="polis/POLIS_BASIS_SAME"></a>Основание уже такое `u7-dev/polis/polis/POLIS_BASIS_SAME` | Новый текст буква в букву совпадает с нынешним. | kind: conflict |  |
| <a id="polis/POLIS_DESCRIPTION_SAME"></a>Описание уже такое `u7-dev/polis/polis/POLIS_DESCRIPTION_SAME` | Новое описание буква в букву совпадает с нынешним. | kind: conflict |  |
| <a id="polis/POLIS_LEADER_CANNOT_LEAVE"></a>Руководитель не может выйти `u7-dev/polis/polis/POLIS_LEADER_CANNOT_LEAVE` | Компания без руководителя не остаётся, а сменить его пока нельзя. | kind: conflict |  |
| <a id="polis/POLIS_LEADER_PROTECTED"></a>Руководителя нельзя исключить или лишить голоса `u7-dev/polis/polis/POLIS_LEADER_PROTECTED` | Руководитель — всегда член с голосом, а сменить его пока нельзя. | kind: conflict |  |
| <a id="polis/POLIS_NAME_SAME"></a>Имя уже такое `u7-dev/polis/polis/POLIS_NAME_SAME` | Новое имя буква в букву совпадает с нынешним. | kind: conflict |  |
| <a id="polis/POLIS_NAME_TAKEN"></a>Имя занято `u7-dev/polis/polis/POLIS_NAME_TAKEN` | Имя стоит у другой компании или стояло раньше: оставленное имя остаётся за ней. Регистр и лишние пробелы не в счёт. | kind: conflict; payload: { name: string — Имя компании } |  |
| <a id="polis/POLIS_NOT_FOUND"></a>Компании нет `u7-dev/polis/polis/POLIS_NOT_FOUND` | Компании с таким идентификатором или именем нет. | kind: not_found; payload: { polisId: string (uuid) — Идентификатор компании; name: string — Имя компании } | ← Отказывает ошибкой: [Изменить текст](../company/editText.md), [Вернуть прежний текст](../company/restoreText.md), [Что сделано по проекту](../labor/getProjectWork.md) (внешний модуль), [Запись работы](../labor/getWork.md) (внешний модуль), [Записи работы проекта](../labor/listWork.md) (внешний модуль), [Компания](getPolis.md) (внешний модуль), [История компании](getPolisHistory.md) (внешний модуль), [Проект](../projects/getProject.md) (внешний модуль), [Проекты компании](../projects/listProjects.md) (внешний модуль) |
| <a id="polis/POLIS_NOT_MEMBER"></a>Не член компании `u7-dev/polis/polis/POLIS_NOT_MEMBER` | Человек сейчас не член компании: действие его не касается. | kind: conflict |  |
| <a id="polis/POLIS_PERSON_UNKNOWN"></a>Человек не найден `u7-dev/polis/polis/POLIS_PERSON_UNKNOWN` | Сервис людей не знает такого человека. | kind: not_found; payload: { personIds: string (uuid)[] — Кого сервис людей не знает } |  |
| <a id="polis/POLIS_RECORD_NOT_FOUND"></a>Записи нет `u7-dev/polis/polis/POLIS_RECORD_NOT_FOUND` | В истории компании нет записи с таким номером. | kind: not_found; payload: { record: integer — Номер записи в истории компании } |  |
| <a id="polis/POLIS_VOICE_ABSENT"></a>Голоса и так нет `u7-dev/polis/polis/POLIS_VOICE_ABSENT` | У этого члена компании голоса нет: снимать нечего. | kind: conflict |  |
| <a id="polis/POLIS_VOICE_ALREADY"></a>Голос уже есть `u7-dev/polis/polis/POLIS_VOICE_ALREADY` | У этого члена компании голос уже есть. | kind: conflict |  |
| <a id="polis/POLIS_VOICE_PATH_SAME"></a>Путь к голосу уже такой `u7-dev/polis/polis/POLIS_VOICE_PATH_SAME` | Новый текст буква в букву совпадает с действующим. | kind: conflict |  |
