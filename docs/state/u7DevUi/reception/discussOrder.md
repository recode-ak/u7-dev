<!-- dmg-core docs gen — не править -->

# Обсудить заказ

Вид: Сторис (`story`) · id: `u7DevUi/reception/discussOrder`

Человек узнаёт, с чем приходят, с кем говорить о заказе и как связаться.

Код: `platform/ui/src/reception/discuss-order/discuss-order.story.ts`

## Вход

- Старт: [Хочу заказать](haveTask.md)
- Действие [Хочу заказать](../projects/projectCard.md#wantOrder) на экране [Проект](../projects/projectCard.md) → [Хочу заказать](haveTask.md)
- Действие [Хочу заказать](../projects/projectList.md#wantOrder) на экране [Проекты](../projects/projectList.md) → [Хочу заказать](haveTask.md)
- Действие [Обсудить заказ](aboutCompany.md#talkOrder) на экране [О компании](aboutCompany.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](help.md#talkOrder) на экране [Помощь](help.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](howWeWork.md#talkOrder) на экране [Как мы работаем](howWeWork.md) → [Обсудить заказ](orderContact.md)
- Действие [Обсудить заказ](leader.md#talkOrder) на экране [Руководитель](leader.md) → [Обсудить заказ](orderContact.md)
- Действие [Хочу заказать](lobby.md#task) на экране [Приёмная](lobby.md) → [Хочу заказать](haveTask.md)

## Переходы

- [Хочу заказать](haveTask.md) → [Проект](../projects/projectCard.md) (Проекты), [О компании](aboutCompany.md) (О компании), [Как мы работаем](howWeWork.md) (Как мы работаем), [Обсудить заказ](orderContact.md) (Обсудить заказ)
- [Обсудить заказ](orderContact.md) → [Как мы работаем](howWeWork.md) (Как мы работаем)

## Связи

- → Включает: [Хочу заказать](haveTask.md), [Обсудить заказ](orderContact.md)
- ← Ведёт в сторис: [Проекты компании](../projects/seeProjects.md)
- ← Не включает сторис: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `callers`: guest, user
- `goal`: чтобы с любой страницы дойти до живого человека
