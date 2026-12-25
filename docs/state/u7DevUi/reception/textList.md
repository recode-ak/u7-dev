<!-- dmg-core docs gen — не править -->

# Править тексты

Вид: Экран (`screen`) · id: `u7DevUi/reception/textList`

Руководитель выбирает, какую страницу поменять в «Приёмной».

Код: `platform/ui/src/reception/edit-texts/text-list.screen.ts`, `frontend/reception/logic/src/edit-texts/text-list.scode.ts`, `frontend/reception/chat/src/edit-texts/text-list.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md)
- ← Включает: [Правка текстов](editTexts.md)
- ← Ведёт на экран: [Править тексты](lobby.md#editTexts)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/textList/howWeWork` | Текст о работе частями и оплате. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="invitation"></a>Руководитель `u7DevUi/reception/textList/invitation` | Личное приглашение и контакты руководителя. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="order"></a>Хочу заказать `u7DevUi/reception/textList/order` | Текст страницы для заказчика. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="orderContact"></a>Обсудить заказ `u7DevUi/reception/textList/orderContact` | Кто отвечает за заказы и как с ним связаться. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="work"></a>Работать у нас `u7DevUi/reception/textList/work` | Текст страницы для того, кто ищет работу. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="workContact"></a>Обсудить работу `u7DevUi/reception/textList/workContact` | Кто расскажет о работе у нас и как с ним связаться. |  | → Ведёт на экран: [Текст](textPart.md) |

## Свойства

- `examples`: leaderEdits, notLeader

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canEdit` | boolean | да | Руководитель ли это: нет — менять нечего |
