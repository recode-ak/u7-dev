<!-- dmg-core docs gen — не править -->

# Знакомство с компанией

Вид: Сторис (`story`) · id: `u7DevUi/reception/meetCompany`

Человек узнаёт, что это за компания, как она работает и как с ней связаться.

Код: `platform/ui/src/reception/meet-company/meet-company.story.ts`

## Вход

- Старт: [Старт](welcome.md)
- Вход приложения [Бот компании u7-dev](../../index.md#u7DevBot) (`start`) → [Старт](welcome.md)
- Действие [Хочу заказать](../projects/projectCard.md#wantOrder) на экране [Проект](../projects/projectCard.md) → [Хочу заказать](haveTask.md)
- Действие [Хочу заказать](../projects/projectList.md#wantOrder) на экране [Проекты](../projects/projectList.md) → [Хочу заказать](haveTask.md)

## Переходы

- [О компании](aboutCompany.md) → [Проект](../projects/projectCard.md) (Проекты), [Как мы работаем](howWeWork.md) (Как мы работаем), [Руководитель](leader.md) (Руководитель), [Обсудить заказ](orderContact.md) (Обсудить заказ), [Обсудить работу](workContact.md) (Обсудить работу)
- [Хочу заказать](haveTask.md) → [Проект](../projects/projectCard.md) (Проекты), [О компании](aboutCompany.md) (О компании), [Как мы работаем](howWeWork.md) (Как мы работаем), [Обсудить заказ](orderContact.md) (Обсудить заказ)
- [Помощь](help.md) → [Обсудить заказ](orderContact.md) (Обсудить заказ), [Обсудить работу](workContact.md) (Обсудить работу)
- [Как мы работаем](howWeWork.md) → [О компании](aboutCompany.md) (О компании), [Обсудить заказ](orderContact.md) (Обсудить заказ), [Обсудить работу](workContact.md) (Обсудить работу)
- [Руководитель](leader.md) → [Обсудить заказ](orderContact.md) (Обсудить заказ), [Обсудить работу](workContact.md) (Обсудить работу)
- [Приёмная](lobby.md) → [Проект](../projects/projectCard.md) (Проекты), [О компании](aboutCompany.md) (О компании), [Хочу заказать](haveTask.md) (Хочу заказать), [Как мы работаем](howWeWork.md) (Как мы работаем), [Руководитель](leader.md) (Руководитель), [Править тексты](textList.md) (Править тексты), [Работать у нас](workWithUs.md) (Работать у нас)
- [Обсудить заказ](orderContact.md) → [Как мы работаем](howWeWork.md) (Как мы работаем)
- [Старт](welcome.md) → [Сделано мной](../polisReports/myReports.md) (Сделано мной), [Я поручил](../polisTasks/authoredTasks.md) (Я поручил), [На мне](../polisTasks/myTasks.md) (На мне), [Проект](../projects/projectCard.md) (Проекты), [Помощь](help.md) (Помощь), [Приёмная](lobby.md) (Приёмная)
- [Обсудить работу](workContact.md) → [О компании](aboutCompany.md) (О компании)
- [Работать у нас](workWithUs.md) → [Проект](../projects/projectCard.md) (Проекты), [О компании](aboutCompany.md) (О компании), [Как мы работаем](howWeWork.md) (Как мы работаем), [Обсудить работу](workContact.md) (Обсудить работу)

## Связи

- → Включает: [О компании](aboutCompany.md), [Хочу заказать](haveTask.md), [Помощь](help.md), [Как мы работаем](howWeWork.md), [Руководитель](leader.md), [Приёмная](lobby.md), [Обсудить заказ](orderContact.md), [Старт](welcome.md), [Обсудить работу](workContact.md), [Работать у нас](workWithUs.md)
- → Ведёт в сторис: [Записать сделанное](../polisReports/recordDone.md), [Я поручил](../polisTasks/viewAuthoredTasks.md), [На мне](../polisTasks/viewMyTasks.md), [Проекты компании](../projects/seeProjects.md), [Правка текстов](editTexts.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `callers`: guest, user
- `goal`: чтобы понять, кто эти люди и можно ли к ним идти
