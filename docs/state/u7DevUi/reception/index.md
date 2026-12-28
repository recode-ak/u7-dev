<!-- dmg-core docs gen — не править -->

# Приёмная

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/reception`

Встречает человека: рассказывает о компании и даёт контакты.

Код: `platform/ui/src/reception/reception.ui-module.ts`

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 3 |
| Экран | 13 |
| Действие экрана | 45 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Обсудить заказ](discussOrder.md) `discussOrder` | Человек узнаёт, с чем приходят, с кем говорить о заказе и как связаться. | callers: guest, user; goal: чтобы с любой страницы дойти до живого человека; start: u7DevUi/reception/haveTask |
| [Правка текстов](editTexts.md) `editTexts` | Руководитель меняет приглашение, тексты страниц, описание компании и слова о Голосе. | callers: user; goal: чтобы люди видели верные слова, а программист для этого был не нужен; start: u7DevUi/reception/textList |
| [Знакомство с компанией](meetCompany.md) `meetCompany` | Человек узнаёт, что это за компания, как она работает и как с ней связаться. | callers: guest, user; goal: чтобы понять, кто эти люди и можно ли к ним идти; start: u7DevUi/reception/welcome |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [О компании](aboutCompany.md) `aboutCompany` | Чем занимается компания, кто в ней и как получают голос в общих решениях. | examples: alone, crowded, bare, silent |
| [Запись о компании](companyRecord.md) `companyRecord` | Руководитель смотрит описание компании или слова о Голосе и меняет их. | examples: description, empty, closed, emptyClosed, silent |
| [Хочу заказать](haveTask.md) `haveTask` | Заказчику: с какими задачами приходят и где узнать остальное. | examples: text |
| [Помощь](help.md) `help` | Что умеет бот, как им пользоваться, что он хранит о человеке и кого спросить; своим — как работать с задачами. | examples: text, ours |
| [Как мы работаем](howWeWork.md) `howWeWork` | Работа небольшими частями, оплата и когда договариваются о сумме. | examples: text |
| [Руководитель](leader.md) `leader` | Кто руководит компанией, его приглашение и как ему написать. | examples: starting, written, noContacts, another, anotherUnnamed, anotherNoContacts |
| [Приёмная](lobby.md) `lobby` | С чего начать заказчику и тому, кто ищет работу. | examples: visitor, leader |
| [Обсудить заказ](orderContact.md) `orderContact` | С кем говорить о заказе, и как с ним связаться. | examples: starting, written, noContacts |
| [Править тексты](textList.md) `textList` | Руководитель выбирает, что из слов о компании поменять. | examples: leaderEdits, notLeader |
| [Текст](textPart.md) `textPart` | Руководитель смотрит текст, меняет его или возвращает прежний. | examples: page, starting, empty, unreachable, closed |
| [Старт](welcome.md) `welcome` | Приветствие по имени, чей это бот и вход в разделы. | examples: ours, newcomer, bareCompany, companySilent, nameless, unrecognized, allSilent |
| [Обсудить работу](workContact.md) `workContact` | С кем говорить о работе у нас, и как с ним связаться. | examples: starting, written, noContacts |
| [Работать у нас](workWithUs.md) `workWithUs` | Тому, кто ищет работу: нужен ли опыт, как здесь работают и что написать о себе. | examples: text |

## Свойства

- `section`: true
