<!-- dmg-core docs gen — не править -->

# Состояние приложения

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

<a id="u7-dev"></a>
## u7-dev

Вид: Приложение (`app`) · id: `u7-dev`

Компания разработки приложений в Уральске: люди приходят через бота компании

### Состав

| Вид | Узлов |
|---|---|
| Модуль | 7 |
| Агрегат | 14 |
| UC | 100 |
| Задание | 2 |
| Доменное правило | 50 |
| Событие | 61 |
| Ошибка | 94 |

### Модуль

| Узел | Описание | Свойства |
|---|---|---|
| [Компания](u7-dev/company/index.md) `company` | Хранит, что компания говорит о себе в «Приёмной», и решает, кому править это и её запись в open-polis, кому заводить и менять проекты и принимать цели внутри них. Утром говорит организаторам, что готов итог дня. |  |
| [История (open-polis)](u7-dev/history/index.md) (внешний модуль) `history` | Что менялось в компании, проекте или задаче, по id: кто, когда, что было и что стало, — для чтения. Записи появляются от действий «Полиса» и «Проектов». |  |
| [Труд (open-polis)](u7-dev/labor/index.md) (внешний модуль) `labor` | Что сделано по проекту: сводка, записи работы, время людей и агентов — для чтения. Записи появляются в open-polis сами, по сессиям агентов. |  |
| [Полис (open-polis)](u7-dev/polis/index.md) (внешний модуль) `polis` | Компания, проект-полис или подразделение: внутри кого стоит, руководитель, организаторы, члены, голос и путь к нему, участники и набор, приложение-хозяин — прочитать и изменить от имени человека, право проверяет open-polis. Завести можно полис внутри другого, а войти в него организатором — из полиса уровнем выше; компанию, что стоит сама, регистрируют и приложение-хозяина меняют только там. |  |
| [Проекты (open-polis)](u7-dev/projects/index.md) (внешний модуль) `projects` | Проекты компании, вложенные цели и их приёмка: прочитать и изменить от имени человека, право проверяет open-polis. Дело с `ownPolisId` — проект: им управляют организаторы его полиса. Без него — цель: ею управляют организаторы полиса, где она стоит, свою правит и её руководитель; дали ей свой полис — она проект. Стоит цель в «Делах» полиса или в «Текущих» — перемещает организатор. Назван принимающий — принимает, возвращает и закрывает выполненным только он. Задача — поручение человеку в «Текущих» полиса или в его цели: ставит её любой член — исполнителю или списку, из которого берут сами; выполняет исполнитель или отмечает организатор; правит, поручает другим, перемещает и отменяет автор или организатор; целью в «Текущих» её делает организатор. Задачу приложения открывает, меняет и закрывает само приложение, которое ведёт полис, без человека; люди её видят, а дело делают в нём. |  |
| [Отчётность (open-polis)](u7-dev/reports/index.md) (внешний модуль) `reports` | Что сделано за день, словами: отчёты к полису или к его цели, поручения, закрытые выполненными, и работа с агентами. Отчёт пишет приложение, которое ведёт полис, или человек о себе; отчёт за неделю — только приложение; правит и стирает только записавший. Раз в день polis собирает итог: что сделано по цели, в полисе и в компании. Читают все: по полису, по цели или по человеку. |  |
| [Пользователи](u7-dev/user/index.md) (внешний модуль) `user` | Кто этот человек: uuid, имя, Telegram, часовой пояс. Ролей и прав здесь нет — их ведёт приложение. |  |

### Каталоги

| Модуль | Файлы |
|---|---|
| [Компания](u7-dev/company/index.md) | [events.md](u7-dev/company/events.md) 4 · [errors.md](u7-dev/company/errors.md) 2 |
| [История (open-polis)](u7-dev/history/index.md) (внешний модуль) | [errors.md](u7-dev/history/errors.md) 1 |
| [Труд (open-polis)](u7-dev/labor/index.md) (внешний модуль) | [errors.md](u7-dev/labor/errors.md) 1 |
| [Полис (open-polis)](u7-dev/polis/index.md) (внешний модуль) | [events.md](u7-dev/polis/events.md) 25 · [errors.md](u7-dev/polis/errors.md) 39 |
| [Проекты (open-polis)](u7-dev/projects/index.md) (внешний модуль) | [events.md](u7-dev/projects/events.md) 31 · [errors.md](u7-dev/projects/errors.md) 35 |
| [Отчётность (open-polis)](u7-dev/reports/index.md) (внешний модуль) | [events.md](u7-dev/reports/events.md) 1 · [errors.md](u7-dev/reports/errors.md) 14 |
| [Пользователи](u7-dev/user/index.md) (внешний модуль) | [errors.md](u7-dev/user/errors.md) 2 |

<a id="u7DevBot"></a>
## Бот компании u7-dev

Вид: Приложение UI (`uiApp`) · id: `u7DevBot`

Знакомит с компанией в Telegram: узнаёт человека, записывает нового, рассказывает о компании и помогает написать руководителю.

### Связи

- → Вход: [Сделано мной](u7DevUi/polisReports/myReports.md), [Я поручил](u7DevUi/polisTasks/authoredTasks.md), [На мне](u7DevUi/polisTasks/myTasks.md), [Старт](u7DevUi/reception/welcome.md)
- → Включает: [Записать сделанное](u7DevUi/polisReports/recordDone.md), [Поставить задачу](u7DevUi/polisTasks/giveTask.md), [Поручение](u7DevUi/polisTasks/handleTask.md), [Новая задача](u7DevUi/polisTasks/taskOpened.md), [Отказ от поручения](u7DevUi/polisTasks/taskRefused.md), [Поручение закрыто](u7DevUi/polisTasks/taskSettled.md), [Я поручил](u7DevUi/polisTasks/viewAuthoredTasks.md), [На мне](u7DevUi/polisTasks/viewMyTasks.md), [Итог дня](u7DevUi/projects/daySummary.md), [Проект из задачи](u7DevUi/projects/openProject.md), [Ведение проектов](u7DevUi/projects/runProjects.md), [Дела компании](u7DevUi/projects/seeProjects.md), [Итог недели](u7DevUi/projects/weekReport.md), [Правка текстов](u7DevUi/reception/editTexts.md), [Знакомство с компанией](u7DevUi/reception/meetCompany.md)
- → Не включает сторис: [Обсудить заказ](u7DevUi/reception/discussOrder.md)

### Состав

| Вид | Узлов |
|---|---|
| Мессенджер приложения | 1 |
| Вход беседы | 4 |
| Точка входа | 4 |

### Мессенджер приложения

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="u7DevBot/messenger"></a>telegram `u7DevBot/messenger` | Мессенджер приложения u7DevBot. | name: telegram; kinds: text; edit: true |  |

### Вход беседы

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="u7DevBot/enter-authored"></a>Я поручил `u7DevBot/enter-authored` | Задачи, которые я поставил другим | entry: authored | → Открывает экран: [Я поручил](u7DevUi/polisTasks/authoredTasks.md)<br>← Открывает вход: [Точка входа authored 1](index.md#u7DevBot/point-authored-1) |
| <a id="u7DevBot/enter-done"></a>Сделано мной `u7DevBot/enter-done` | Что я сделал без поручения | entry: done | → Открывает экран: [Сделано мной](u7DevUi/polisReports/myReports.md)<br>← Открывает вход: [Точка входа done 1](index.md#u7DevBot/point-done-1) |
| <a id="u7DevBot/enter-start"></a>В начало `u7DevBot/enter-start` | Приёмная, дела и помощь | entry: start | → Открывает экран: [Старт](u7DevUi/reception/welcome.md)<br>← Открывает вход: [Точка входа start 1](index.md#u7DevBot/point-start-1) |
| <a id="u7DevBot/enter-tasks"></a>На мне `u7DevBot/enter-tasks` | Задачи, которые делать мне | entry: tasks | → Открывает экран: [На мне](u7DevUi/polisTasks/myTasks.md)<br>← Открывает вход: [Точка входа tasks 1](index.md#u7DevBot/point-tasks-1) |

### Точка входа

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="u7DevBot/point-authored-1"></a>Точка входа authored 1 `u7DevBot/point-authored-1` | Точка входа 1 на вход authored приложения u7DevBot. | entry: authored; via: menu; key: authored | → Открывает вход: [Я поручил](index.md#u7DevBot/enter-authored) |
| <a id="u7DevBot/point-done-1"></a>Точка входа done 1 `u7DevBot/point-done-1` | Точка входа 1 на вход done приложения u7DevBot. | entry: done; via: menu; key: done | → Открывает вход: [Сделано мной](index.md#u7DevBot/enter-done) |
| <a id="u7DevBot/point-start-1"></a>Точка входа start 1 `u7DevBot/point-start-1` | Точка входа 1 на вход start приложения u7DevBot. | entry: start; via: menu; key: start | → Открывает вход: [В начало](index.md#u7DevBot/enter-start) |
| <a id="u7DevBot/point-tasks-1"></a>Точка входа tasks 1 `u7DevBot/point-tasks-1` | Точка входа 1 на вход tasks приложения u7DevBot. | entry: tasks; via: menu; key: tasks | → Открывает вход: [На мне](index.md#u7DevBot/enter-tasks) |

### Свойства

- `set`: u7DevUi
- `channel`: dmg-ui-dialog
- `roots`: u7DevUi/reception/meetCompany, u7DevUi/projects/openProject

#### `entries`

```json
[{"name":"start","label":"В начало","description":"Приёмная, дела и помощь","screen":"u7DevUi/reception/welcome","params":{}},{"name":"tasks","label":"На мне","description":"Задачи, которые делать мне","screen":"u7DevUi/polisTasks/myTasks","params":{}},{"name":"authored","label":"Я поручил","description":"Задачи, которые я поставил другим","screen":"u7DevUi/polisTasks/authoredTasks","params":{}},{"name":"done","label":"Сделано мной","description":"Что я сделал без поручения","screen":"u7DevUi/polisReports/myReports","params":{}}]
```

<a id="u7DevUi"></a>
## UI u7-dev

Вид: Набор UI (`uiSet`) · id: `u7DevUi`

Разделы, с которыми человек встречается в канале компании.

### Состав

| Вид | Узлов |
|---|---|
| Сторис | 11 |
| Экран | 39 |
| Уведомление | 5 |
| Действие экрана | 200 |
| Место | 1 |
| Вклад | 2 |
| Вариант вклада | 5 |
| UI-модуль | 4 |

### UI-модуль

| Узел | Описание | Свойства |
|---|---|---|
| [Сделанное](u7DevUi/polisReports/index.md) `polisReports` | Что человек сделал без поручения: записать, увидеть, исправить. | section: true; suppliedBy: open-polis |
| [Задачи](u7DevUi/polisTasks/index.md) `polisTasks` | Что ждёт человека, что он поручил и уведомления о том и другом. | section: true; suppliedBy: open-polis |
| [Дела](u7DevUi/projects/index.md) `projects` | Показывает, чем компания занята и что уже сделано; координатор заводит и меняет здесь проекты. |  |
| [Приёмная](u7DevUi/reception/index.md) `reception` | Встречает человека: рассказывает о компании и даёт контакты. | section: true |

### Свойства

- `app`: u7-dev
