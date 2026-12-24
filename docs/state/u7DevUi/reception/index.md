<!-- dmg-core docs gen — не править -->

# Приёмная

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/reception`

Встречает человека: рассказывает о компании, помогает написать руководителю и показывает, что о человеке записано.

Код: `platform/ui/src/reception/reception.ui-module.ts`

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 1 |
| Экран | 7 |
| Действие экрана | 13 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Знакомство с компанией](meetCompany.md) `meetCompany` | Человек узнаёт, что это за компания, что о нём записано и как написать руководителю. | callers: guest, user; goal: чтобы понять, кто эти люди и можно ли к ним идти; start: u7DevUi/reception/welcome |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [О компании](aboutCompany.md) `aboutCompany` | Чем занимается компания, кто в ней и как получают голос в общих решениях. | examples: alone, crowded, bare, silent |
| [Хочу заказать](haveTask.md) `haveTask` | Заказчику: рассказать о задаче своими словами и чего ждать в ответ. | examples: text |
| [Как мы работаем](howWeWork.md) `howWeWork` | Работа небольшими частями, оплата и когда договариваются о сумме. | examples: text |
| [Руководитель](leader.md) `leader` | Кто руководит компанией, его приглашение и как ему написать. | examples: author, noNick, noPhone, silent, another, anotherUnnamed, anotherNoNick, anotherLater |
| [Что о тебе записано](myRecord.md) `myRecord` | Имя, Telegram, часовой пояс и день записи — всё, что общий список людей хранит о человеке. | examples: outsider, member, placeUnknown, farAway |
| [Старт](welcome.md) `welcome` | Приветствие по имени, рассказ о компании и вход на страницы раздела. | examples: newcomer, leader, member, bareCompany, companySilent, nameless, unrecognized, allSilent |
| [Работать у нас](workWithUs.md) `workWithUs` | Тому, кто ищет работу: нужен ли опыт, как здесь работают и что написать о себе. | examples: text |

## Свойства

- `section`: true
