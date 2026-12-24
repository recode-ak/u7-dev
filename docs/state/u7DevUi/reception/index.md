<!-- dmg-core docs gen — не править -->

# Приёмная

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/reception`

Встречает человека: рассказывает о компании и помогает написать руководителю.

Код: `platform/ui/src/reception/reception.ui-module.ts`

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 2 |
| Экран | 10 |
| Действие экрана | 25 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Правка текстов](editTexts.md) `editTexts` | Руководитель меняет приглашение, телефон, срок ответа и тексты страниц. | callers: user; goal: чтобы люди видели верные слова, а программист для этого был не нужен; start: u7DevUi/reception/textList |
| [Знакомство с компанией](meetCompany.md) `meetCompany` | Человек узнаёт, что это за компания, как она работает и как написать руководителю. | callers: guest, user; goal: чтобы понять, кто эти люди и можно ли к ним идти; start: u7DevUi/reception/welcome |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [О компании](aboutCompany.md) `aboutCompany` | Чем занимается компания, кто в ней и как получают голос в общих решениях. | examples: alone, crowded, bare, silent |
| [Хочу заказать](haveTask.md) `haveTask` | Заказчику: рассказать о задаче своими словами и написать руководителю. | examples: text, noPhone, noNick, silent |
| [Помощь](help.md) `help` | Что умеет бот, как им пользоваться, что он хранит о человеке и кого спросить. | examples: text |
| [Как мы работаем](howWeWork.md) `howWeWork` | Работа небольшими частями, оплата и когда договариваются о сумме. | examples: text |
| [Руководитель](leader.md) `leader` | Кто руководит компанией, его приглашение и как ему написать. | examples: author, noNick, noPhone, silent, silentPhone, another, anotherUnnamed, anotherNoNick, anotherLater |
| [Приёмная](lobby.md) `lobby` | Коротко о компании и вход на страницы о ней. | examples: outsider, leader, newLeader, member, bareCompany, companySilent |
| [Править тексты](textList.md) `textList` | Руководитель выбирает, что поменять в «Приёмной». | examples: leaderEdits, notLeader |
| [Текст](textPart.md) `textPart` | Руководитель смотрит текст, меняет его или возвращает прежний. | examples: page, empty, closed |
| [Старт](welcome.md) `welcome` | Приветствие по имени, чей это бот и вход в разделы. | examples: newcomer, bareCompany, companySilent, nameless, unrecognized, allSilent |
| [Работать у нас](workWithUs.md) `workWithUs` | Тому, кто ищет работу: нужен ли опыт, как здесь работают и что написать о себе. | examples: text |

## Свойства

- `section`: true
