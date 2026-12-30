import { fact, whole } from '@u7-dev/chat-kit';
import { ProjectHistoryScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

type Entry = NonNullable<
  DataOf<typeof ProjectHistoryScreenDef>['entries']
>[number];

const SILENT = 'История изменений сейчас не открывается, загляни чуть позже.';

/** Что случилось; у простой правки проекта хватает самих перемен. */
const WHAT: Record<Entry['kind'], (part: string) => string | undefined> = {
  created: () => 'Проект заведён',
  changed: () => undefined,
  managerAssigned: () => undefined,
  acceptorAssigned: () => undefined,
  ownPolisGiven: () => 'Теперь здесь своя команда',
  stageAdded: (part) => `Новая стадия «${part}»`,
  stageChanged: (part) => `Стадия «${part}»`,
  stageDueMoved: (part) => `Стадия «${part}»`,
  stageSplit: (part) => `Стадию «${part}» разделили`,
  stageRemoved: (part) => `Стадию «${part}» убрали`,
  stageStarted: (part) => `Стадию «${part}» начали`,
  stageSubmitted: (part) => `Стадия «${part}» сделана, ждёт приёмки`,
  stageAccepted: (part) => `Стадия «${part}» принята`,
  stageReturned: (part) => `Стадию «${part}» вернули доделать`,
  goalAdded: () => 'Цель заведена',
  goalStarted: () => 'Цель начали',
  goalSubmitted: () => 'Цель сдана, ждёт приёмки',
  goalReturned: () => 'Цель вернули доделать',
  goalAccepted: () => 'Цель принята',
  goalDone: () => 'Цель сделана',
  goalStopped: () => 'Цель остановлена',
  completed: () => 'Проект выполнен',
  stopped: () => 'Проект остановлен',
  wordsCorrected: (part) => (part === '' ? undefined : `Стадия «${part}»`),
};

/** Как назвать поле и что сказать, когда значения нет. */
const FIELDS: Record<
  Entry['changes'][number]['field'],
  { readonly label: string; readonly none: string }
> = {
  name: { label: 'Имя', none: 'нет' },
  result: { label: 'Результат', none: 'нет' },
  customer: { label: 'Заказчик', none: 'нет, делаем для себя' },
  due: { label: 'Срок', none: 'не назван' },
  polis: { label: 'Чей проект', none: 'имя не открывается' },
  manager: { label: 'Ведёт', none: 'имя не открывается' },
  acceptor: { label: 'Принимает', none: 'не назван' },
  check: { label: 'Как проверить', none: 'нет' },
  reason: { label: 'Причина', none: 'нет' },
  ready: { label: 'Готово', none: 'нет' },
  where: { label: 'Где посмотреть', none: 'нет' },
  words: { label: 'Слова приёмки', none: 'нет' },
  outcome: { label: 'Чем кончилось', none: 'нет' },
  remark: { label: 'Что доделать', none: 'нет' },
};

const SAID: Record<Entry['said'][number]['as'], string> = {
  reason: 'Причина',
  ready: 'Готово',
  where: 'Где посмотреть',
  words: 'Слова приёмки',
  outcome: 'Чем кончилось',
  remark: 'Что доделать',
  customer: 'Приняли со слов',
};

/** Длинные слова — началом: иначе страница уходит десятком сообщений. */
const LONGEST = 200;
const short = (text: string): string =>
  text.length > LONGEST ? `${text.slice(0, LONGEST).trimEnd()}…` : text;

/** Строка записи: с подписью — «Подпись: значение». */
type Line = { readonly label?: string; readonly text: string };

const lines = (entry: Entry): Line[] => {
  const { kind, part = '', corrected, changes, said } = entry;
  const what = WHAT[kind](part);
  return [
    ...(what === undefined ? [] : [{ text: what }]),
    ...(corrected === undefined
      ? []
      : [{ text: `Исправлены слова в записи за ${corrected}` }]),
    ...changes.flatMap(({ field, now, was }) => {
      const { label, none } = FIELDS[field];
      return [
        { label, text: short(now ?? none) },
        { label: 'Было', text: short(was ?? none) },
      ];
    }),
    ...said.map(({ as, text }) => ({ label: SAID[as], text: short(text) })),
  ];
};

/** «История» в беседе: день, человек или агент за него, под ними — что изменилось. */
export const ProjectHistoryView = ScreenPresenter.of(ProjectHistoryScreenDef, {
  render: ({ data }, kit) => {
    const { label } = ProjectHistoryScreenDef;
    if (data?.entries === undefined) {
      return kit.message(
        new TextBuilder().bold(label).paragraph().text(SILENT).build(),
      );
    }
    const text = new TextBuilder().bold(`${data.name}. ${label}`);
    for (const entry of data.entries) {
      const { day, who, agent } = entry;
      const when = who === undefined ? day : `${day}, ${who}`;
      text.paragraph().bold(agent ? `${when} — записал агент` : when);
      for (const line of lines(entry)) {
        if (line.label === undefined) text.line().text(line.text);
        else fact(text.line(), line.label, line.text);
      }
    }
    const { options } = ViewRows.of(kit.options).join('turn', [
      'newer',
      'older',
    ]);
    return whole(kit, text.build(), options);
  },
});
