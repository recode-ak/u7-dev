import { fact } from '@u7-dev/chat-kit';
import {
  SPANS,
  type SummaryBlockers,
  type WeekReport,
  WeekReportNotificationDef,
  type WeekRow,
} from '@u7-dev/ui';
import type { NotificationDataOf } from 'dmg-ui';
import { type FormattedText, NotificationPresenter } from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import { goalFacts } from '../shared/goal-count';
import { blockerText } from './blocker-text';
import { deedsMessage, MAX } from './deeds-message';
import { carriedText, weekText } from './week-deeds-text';

/**
 * Не влезло — короче рассказы, потом меньше помех у каждого дела: лучше по
 * одной у всех, чем все у первых. `brief: 0` — рассказа нет.
 */
const SIZES = [
  { text: 1500, brief: 200, blockers: 20 },
  { text: 800, brief: 120, blockers: 20 },
  { text: 400, brief: 60, blockers: 20 },
  { text: 200, brief: 0, blockers: 20 },
  { text: 200, brief: 0, blockers: 2 },
  { text: 200, brief: 0, blockers: 1 },
] as const;
type Size = (typeof SIZES)[number];
/** Столько помех прошлых недель остаётся, когда места не хватило. */
const CARRIED_MIN = 5;

const REST = '\n\nЦеликом — за «Подробнее».';
const UNREAD = 'Прочитать его сейчас не вышло — открой «Подробнее».';

const blockers = (
  label: string,
  { shown, more }: SummaryBlockers,
): readonly string[] => {
  if (shown.length === 0 && more === 0) return [];
  const rest = more > 0 ? [`И ещё: ${more}`] : [];
  const lines = [...shown.map(blockerText), ...rest];
  return lines.length === 1 ? [`${label} ${lines[0]}`] : [label, ...lines];
};

/** Первые `max` помех, остальные — числом. */
const few = (
  { shown, more }: SummaryBlockers,
  max: number,
): SummaryBlockers => ({
  shown: shown.slice(0, max),
  more: more + Math.max(0, shown.length - max),
});

const standing = ({
  due,
  goals,
}: Pick<WeekReport, 'due' | 'goals'>): readonly string[] => {
  const said = [
    ...(due === undefined ? [] : [`Срок: ${due}`]),
    ...(goals === undefined
      ? []
      : goalFacts(goals).map(([label, value]) => `${label}: ${value}`)),
  ];
  return said.length === 0 ? [] : [`${said.join('. ')}.`];
};

const row = (one: WeekRow, { brief, blockers: max }: Size): string =>
  [
    one.name,
    ...(brief === 0 || one.brief === undefined ? [] : [cut(one.brief, brief)]),
    ...blockers('Мешает:', few(one.blockers, max)),
    ...standing(one),
  ].join('\n');

const paragraphs = (report: WeekReport, size: Size): readonly string[] => {
  const { text, rows, moreRows, other } = report;
  return [
    // Слова о самой компании; обычно их нет, есть только строки.
    [
      ...(text === undefined ? [] : [cut(text, size.text)]),
      ...blockers('Мешает:', few(report.blockers, size.blockers)),
      ...standing(report),
    ],
    ...rows.map((one) => [row(one, size)]),
    moreRows > 0 ? [`Ещё проектов: ${moreRows}`] : [],
    other === undefined
      ? []
      : [
          `${rows.length > 0 ? 'Записей вне этих проектов' : 'Записей за неделю'}: ${other.count}`,
          ...blockers('Мешает:', few(other.blockers, size.blockers)),
        ],
  ].flatMap((lines) => (lines.length === 0 ? [] : [lines.join('\n')]));
};

type Data = NotificationDataOf<typeof WeekReportNotificationDef>;
type Told = Data & { readonly report: WeekReport };

/** Неделя из дел; ступени — те же, что у дня. */
export const weekDeedsText = ({
  words,
  report,
  carried,
}: Told): FormattedText =>
  deedsMessage(report.deeds ?? {}, (text, deeds, size) => {
    fact(text, SPANS.week.title, words);
    weekText(text, { ...report, deeds }, size);
    carriedText(text, carried, size.carried);
  });

/** Прежняя неделя; итог целиком — на экране, за «Подробнее». */
export const weekReportText = ({ words, report, carried }: Data): string => {
  const title = `${SPANS.week.title}: ${words}`;
  if (report === undefined) return `${title}\n${UNREAD}`;
  const tail = (silent: SummaryBlockers): string => {
    const lines = blockers('Мешает с прошлых недель:', silent);
    return lines.length === 0 ? '' : `\n\n${lines.join('\n')}`;
  };
  const texts = SIZES.map((size) =>
    [title, ...paragraphs(report, size)].join('\n\n'),
  );
  const full = tail(carried);
  const whole = texts.find((text) => text.length + full.length <= MAX);
  if (whole !== undefined) return whole + full;
  // Режем середину: помехи молчащих проектов больше нигде в сообщении не видны.
  const end = tail(few(carried, CARRIED_MIN)) + REST;
  return cut(texts.at(-1) ?? title, MAX - end.length) + end;
};

/** «Итог недели» в беседе. */
export const WeekReportView = NotificationPresenter.for(
  WeekReportNotificationDef,
  (data) =>
    data.report?.deeds === undefined
      ? weekReportText(data)
      : weekDeedsText({ ...data, report: data.report }),
);
