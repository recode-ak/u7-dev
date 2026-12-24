<!-- dmg-core docs gen — не править -->

# Старт

Вид: Экран (`screen`) · id: `u7DevUi/reception/welcome`

Приветствие по имени, рассказ о компании и вход на страницы раздела.

Код: `platform/ui/src/reception/meet-company/welcome.screen.ts`, `frontend/reception/logic/src/meet-company/welcome.scode.ts`, `frontend/reception/chat/src/meet-company/welcome.view.ts`

## Связи

- → Читает UC: [Компания](../../u7-dev/polis/getPolis.md) (внешний модуль)
- ← Открывает экран: [В начало](../../index.md#u7DevBot/enter-start)
- ← Вход: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Включает: [Знакомство с компанией](meetCompany.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 3 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="leader"></a>Руководитель `u7DevUi/reception/welcome/leader` | Приглашение руководителя и как ему написать. |  | → Ведёт на экран: [Руководитель](leader.md) |
| <a id="record"></a>Что обо мне записано `u7DevUi/reception/welcome/record` | Своя запись; видна тому, кого узнали. |  | → Ведёт на экран: [Что о тебе записано](myRecord.md) |
| <a id="task"></a>Есть задача `u7DevUi/reception/welcome/task` | Тому, кому нужна работа компании. |  | → Ведёт на экран: [Есть задача](haveTask.md) |

## Свойства

- `examples`: newcomer, leader, member, bareCompany, companySilent, nameless, unrecognized, allSilent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `recognized` | boolean | да | Человека узнали; нет — о записи ни слова |
| `name` | string | нет | Имя для приветствия; нет — человек не назвался |
| `company` | object (поля — в Def, отпечаток be99) | нет | Сведения о компании; нет — сейчас не прочитать |
