import { describe, expect, it } from 'bun:test';
import { projectsCodes } from '@u7-dev/fe-projects';
import {
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectsUiModuleDef,
  ProjectWorkScreenDef,
} from '@u7-dev/ui';
import { onlySection } from '@u7-dev/ui/testing';
import { AppCodeLoaders } from 'dmg-ui';
import { AppChatViews, DialogRenderer } from 'dmg-ui/chat-ui';
import { ExamplePreview } from 'dmg-ui/testing';
import { projectsChatViews } from './projects-chat.views';

// Владелец текстов раздела: каждый пример экрана — целиком.

const SET = onlySection(ProjectsUiModuleDef);

// Примеры несут готовые данные: open-polis никто не читает.
const codes = AppCodeLoaders.ofSet(SET, [
  projectsCodes({ polisId: '', clock: () => 0, logger: { error: () => {} } }),
]);
const views = AppChatViews.ofSet(SET, [projectsChatViews]);
const preview = new ExamplePreview({
  set: SET,
  codes,
  renderer: new DialogRenderer(views),
});

const all = async (
  def: Parameters<typeof preview.screen>[0] & { readonly examples: object },
) => {
  const texts: string[] = [];
  for (const name of Object.keys(def.examples)) {
    texts.push(`— ${name} —\n${await preview.screen(def, name)}`);
  }
  return texts.join('\n\n');
};

describe('тексты раздела «Проекты»', () => {
  it('список', async () => {
    expect(await all(ProjectListScreenDef)).toMatchInlineSnapshot(`
      "— several —
      Проекты

      Вот чем мы заняты. Открой проект — увидишь, что уже сделано.

      Сайт пекарни
      Заказчик: Пекарня
      Принято частей: 1 из 3
      Срок: 1 июня

      Бот компании
      Свой проект
      Выполнен
      Принято частей: 2 из 2

      Очередь в поликлинику
      Свой проект
      Остановлен

      [Сайт пекарни]
      [Бот компании]
      [Очередь в поликлинику]

      — noProjects —
      Проекты

      Проектов пока нет: мы только начинаем. Есть задача — может, твой станет первым. Загляни в «Приёмную», там сказано, как нам написать.

      — projectsSilent —
      Проекты

      Проекты сейчас не открываются, загляни чуть позже."
    `);
  });

  it('страница проекта', async () => {
    expect(await all(ProjectCardScreenDef)).toMatchInlineSnapshot(`
      "— going —
      Сайт пекарни

      Заказы приходят с сайта, а не по телефону.

      Заказчик: Пекарня
      Ведёт: Нурлан
      Срок: 1 июня

      Принято частей: 1 из 3
      1. Форма заказа — принята
      2. Оплата — в работе, срок 1 марта
      3. Доставка — впереди

      [Что сделано]

      — moved —
      Сайт пекарни

      Заказы приходят с сайта, а не по телефону.

      Заказчик: Пекарня
      Ведёт: Нурлан, уже не в компании
      Срок: 1 июня
      Срок меняли, раз: 2

      Принято частей: 0 из 1
      1. Форма заказа — сделана, ждёт приёмки

      [Что сделано]

      — fresh —
      Бот компании

      Люди приходят к нам через бота.

      Свой проект

      На части проект пока не делили.

      [Что сделано]

      — completed —
      Сайт пекарни

      Заказы приходят с сайта, а не по телефону.

      Заказчик: Пекарня
      Ведёт: Нурлан

      Проект выполнен 20 мая.

      Принято частей: 1 из 1
      1. Форма заказа — принята

      [Что сделано]

      — stopped —
      Сайт пекарни

      Заказы приходят с сайта, а не по телефону.

      Заказчик: Пекарня
      Ведёт: Нурлан

      Проект остановлен 20 мая.
      Причина: Заказчик передумал.

      [Что сделано]

      — projectSilent —
      Проект сейчас не открывается, загляни чуть позже."
    `);
  });

  it('что сделано', async () => {
    expect(await all(ProjectWorkScreenDef)).toMatchInlineSnapshot(`
      "— busyWeek —
      Сайт пекарни
      Что сделано за неделю

      Прямо сейчас над проектом работают.

      Оплата
      Выбрали, кто принимает оплату
      Мешает: Нет договора с банком

      Форма заказа
      Форма отправляет заказ

      Время людей: 1 ч 5 мин, из них 15 мин — сразу на два проекта
      ИИ работал сам: 40 мин
      Работали: Нурлан, Нурболат

      Есть свежая работа, она появится здесь позже.

      Это короткий пересказ рабочих записей. Что уже принято — на странице проекта.

      [За вчера]

      — manyTopics —
      Сайт пекарни
      Что сделано за вчера

      Форма заказа
      Форма отправляет заказ

      Ещё тем: 3.

      Время людей: 1 ч 5 мин
      Работали: Нурлан

      Это короткий пересказ рабочих записей. Что уже принято — на странице проекта.

      [За неделю]

      — quietWeek —
      Сайт пекарни
      Что сделано за неделю

      За неделю работы не было. Последний раз работали 12 января.

      [За вчера]

      — notStarted —
      Сайт пекарни
      Что сделано за неделю

      Работа ещё не начиналась.

      [За вчера]

      — workSilent —
      Что сделано за неделю

      Что сделано, сейчас не открывается, загляни чуть позже.

      [За вчера]"
    `);
  });
});
