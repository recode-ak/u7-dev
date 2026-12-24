<!-- dmg-core docs gen — не править -->

# Приёмная

Вид: Экран (`screen`) · id: `u7DevUi/reception/lobby`

Коротко о компании и вход на страницы о ней.

Код: `platform/ui/src/reception/meet-company/lobby.screen.ts`, `frontend/reception/logic/src/meet-company/lobby.scode.ts`, `frontend/reception/chat/src/meet-company/lobby.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md), [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Приёмная](welcome.md#lobby)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>О компании `u7DevUi/reception/lobby/about` | Чем занимается компания, кто в ней и как получают голос. |  | → Ведёт на экран: [О компании](aboutCompany.md) |
| <a id="editTexts"></a>Править тексты `u7DevUi/reception/lobby/editTexts` | Только руководителю: поменять слова бота о компании. |  | → Ведёт на экран: [Править тексты](textList.md) |
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/lobby/howWeWork` | Работа частями и оплата. |  | → Ведёт на экран: [Как мы работаем](howWeWork.md) |
| <a id="leader"></a>Руководитель `u7DevUi/reception/lobby/leader` | Приглашение руководителя и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |
| <a id="task"></a>Хочу заказать `u7DevUi/reception/lobby/task` | Тому, кому нужна работа компании. |  | → Ведёт на экран: [Хочу заказать](haveTask.md) |
| <a id="work"></a>Работать у нас `u7DevUi/reception/lobby/work` | Тому, кто хочет работать в компании. |  | → Ведёт на экран: [Работать у нас](workWithUs.md) |

## Свойства

- `examples`: outsider, leader, newLeader, member, bareCompany, companySilent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `company` | object (поля — в Def, отпечаток eb9e) | нет | Сведения о компании; нет — сейчас не прочитать |
| `unwritten` | "invitation" \| "phone" \| "replyTime" \| "order" \| "work" \| "howWeWork"[] | да | Чего руководитель о себе не написал; прочим — пусто |
