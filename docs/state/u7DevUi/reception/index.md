<!-- dmg-core docs gen — не править -->

# Приём

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/reception`

Встречает человека: рассказывает о компании и показывает, что о нём записано.

Код: `platform/ui/src/reception/reception.ui-module.ts`

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 1 |
| Экран | 4 |
| Действие экрана | 5 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Знакомство с компанией](meetCompany.md) `meetCompany` | Человек узнаёт, что это за компания, что о нём записано и как написать руководителю. | callers: guest, user; goal: чтобы понять, кто эти люди и можно ли к ним идти; start: u7DevUi/reception/welcome |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [Есть задача](haveTask.md) `haveTask` | Заказчику: рассказать о задаче своими словами и чего ждать в ответ. | examples: text |
| [Руководитель](leader.md) `leader` | Кто руководит компанией, его приглашение и как ему написать. | examples: author, noNick, silent, another, anotherUnnamed, anotherLater |
| [Что о тебе записано](myRecord.md) `myRecord` | Имя, Telegram, часовой пояс и день записи — всё, что общий список людей хранит о человеке. | examples: outsider, member, placeUnknown, farAway |
| [Старт](welcome.md) `welcome` | Приветствие по имени, рассказ о компании и вход на страницы раздела. | examples: newcomer, leader, member, bareCompany, companySilent, nameless, unrecognized, allSilent |

## Свойства

- `section`: true
