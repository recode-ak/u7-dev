<!-- dmg-core docs gen — не править -->

# Обсудить заказ

Вид: Сторис (`story`) · id: `u7DevUi/reception/discussOrder`

Человек узнаёт, с кем говорить о заказе и как связаться.

Код: `platform/ui/src/reception/discuss-order/discuss-order.story.ts`

## Вход

- Старт: [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](../projects/projectCard.md#talkOrder) на экране [Проект](../projects/projectCard.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](../projects/projectList.md#talkOrder) на экране [Проекты](../projects/projectList.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](aboutCompany.md#talkOrder) на экране [О компании](aboutCompany.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](haveTask.md#talkOrder) на экране [Хочу заказать](haveTask.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](help.md#talkOrder) на экране [Помощь](help.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](howWeWork.md#talkOrder) на экране [Как мы работаем](howWeWork.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](leader.md#talkOrder) на экране [Руководитель](leader.md) → [Обсудить заказ](orderContact.md)

## Переходы

- [Обсудить заказ](orderContact.md) → [Как мы работаем](howWeWork.md) (Как мы работаем)

## Связи

- → Включает: [Обсудить заказ](orderContact.md)
- ← Ведёт в сторис: [Проекты компании](../projects/seeProjects.md)
- ← Не включает сторис: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `callers`: guest, user
- `goal`: чтобы с любой страницы дойти до живого человека
