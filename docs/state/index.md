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
| Модуль | 3 |
| Агрегат | 3 |
| UC | 12 |
| Событие | 8 |
| Ошибка | 19 |

### Модуль

| Узел | Описание | Свойства |
|---|---|---|
| [Компания](u7-dev/company/index.md) `company` | Хранит, что компания говорит о себе в «Приёмной», и даёт руководителю это править. |  |
| [Полис (open-polis)](u7-dev/polis/index.md) (внешний модуль) `polis` | Компания, её руководитель, члены, голос, путь к нему и история — для чтения. Заводят и правят компании в open-polis. |  |
| [Пользователи](u7-dev/user/index.md) (внешний модуль) `user` | Кто этот человек: uuid, имя, Telegram, часовой пояс. Ролей и прав здесь нет — их ведёт приложение. |  |

### Каталоги

| Модуль | Файлы |
|---|---|
| [Компания](u7-dev/company/index.md) | [events.md](u7-dev/company/events.md) 2 · [errors.md](u7-dev/company/errors.md) 2 |
| [Полис (open-polis)](u7-dev/polis/index.md) (внешний модуль) | [events.md](u7-dev/polis/events.md) 6 · [errors.md](u7-dev/polis/errors.md) 15 |
| [Пользователи](u7-dev/user/index.md) (внешний модуль) | [errors.md](u7-dev/user/errors.md) 2 |

<a id="u7DevBot"></a>
## Бот компании u7-dev

Вид: Приложение UI (`uiApp`) · id: `u7DevBot`

Знакомит с компанией в Telegram: узнаёт человека, записывает нового, рассказывает о компании и помогает написать руководителю.

### Связи

- → Вход: [Старт](u7DevUi/reception/welcome.md)
- → Включает: [Правка текстов](u7DevUi/reception/editTexts.md), [Знакомство с компанией](u7DevUi/reception/meetCompany.md)

### Состав

| Вид | Узлов |
|---|---|
| Мессенджер приложения | 1 |
| Вход беседы | 1 |
| Точка входа | 1 |

### Мессенджер приложения

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="u7DevBot/messenger"></a>telegram `u7DevBot/messenger` | Мессенджер приложения u7DevBot. | name: telegram; kinds: text; edit: true |  |

### Вход беседы

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="u7DevBot/enter-start"></a>В начало `u7DevBot/enter-start` | Приёмная и помощь | entry: start | → Открывает экран: [Старт](u7DevUi/reception/welcome.md)<br>← Открывает вход: [Точка входа start 1](index.md#u7DevBot/point-start-1) |

### Точка входа

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="u7DevBot/point-start-1"></a>Точка входа start 1 `u7DevBot/point-start-1` | Точка входа 1 на вход start приложения u7DevBot. | entry: start; via: menu; key: start | → Открывает вход: [В начало](index.md#u7DevBot/enter-start) |

### Свойства

- `set`: u7DevUi
- `channel`: dmg-ui-dialog
- `roots`: u7DevUi/reception/meetCompany

#### `entries`

```json
[{"name":"start","label":"В начало","description":"Приёмная и помощь","screen":"u7DevUi/reception/welcome","params":{}}]
```

<a id="u7DevUi"></a>
## UI u7-dev

Вид: Набор UI (`uiSet`) · id: `u7DevUi`

Разделы, с которыми человек встречается в канале компании.

### Состав

| Вид | Узлов |
|---|---|
| Сторис | 2 |
| Экран | 10 |
| Действие экрана | 24 |
| UI-модуль | 1 |

### UI-модуль

| Узел | Описание | Свойства |
|---|---|---|
| [Приёмная](u7DevUi/reception/index.md) `reception` | Встречает человека: рассказывает о компании и помогает написать руководителю. | section: true |

### Свойства

- `app`: u7-dev
