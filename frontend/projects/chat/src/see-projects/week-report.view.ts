import {
  type SummaryBlockers,
  type WeekReport,
  WeekReportNotificationDef,
  type WeekRow,
} from '@u7-dev/ui';
import type { NotificationDataOf } from 'dmg-ui';
import { NotificationPresenter } from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import { goalFacts } from '../shared/goal-count';
import { blockerText } from './blocker-text';

/** Сообщение — одно: у Telegram предел 4096 знаков. */
const MAX = 4000;
/** Не влезло — короче рассказы, помехи остаются; ноль — рассказа нет. */
const BRIEFS = [200, 120, 60, 0] as const;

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

const standing = ({ due, goals }: WeekRow): readonly string[] => {
  const said = [
    ...(due === undefined ? [] : [`Срок: ${due}`]),
    ...(goals === undefined
      ? []
      : goalFacts(goals).map(([label, value]) => `${label}: ${value}`)),
  ];
  return said.length === 0 ? [] : [`${said.join('. ')}.`];
};

const row = (one: WeekRow, room: number): string =>
  [
    one.name,
    ...(room === 0 ? [] : [cut(one.brief, room)]),
    ...blockers('Мешает:', one.blockers),
    ...standing(one),
  ].join('\n');

const paragraphs = (
  { rows, moreRows, other }: WeekReport,
  room: number,
): readonly string[] => [
  ...rows.map((one) => row(one, room)),
  ...(moreRows > 0 ? [`Ещё проектов: ${moreRows}`] : []),
  ...(other === undefined
    ? []
    : [
        [
          `Записей вне этих проектов: ${other.count}`,
          ...blockers('Мешает:', other.blockers),
        ].join('\n'),
      ]),
];

/** Текст сообщения; итог целиком — на экране, за «Подробнее». */
export const weekReportText = ({
  words,
  report,
  carried,
}: NotificationDataOf<typeof WeekReportNotificationDef>): string => {
  const title = `Итог недели: ${words}`;
  if (report === undefined) return `${title}\n${UNREAD}`;
  const silent = blockers('Мешает с прошлых недель:', carried);
  const texts = BRIEFS.map((room) =>
    [
      title,
      ...paragraphs(report, room),
      ...(silent.length === 0 ? [] : [silent.join('\n')]),
    ].join('\n\n'),
  );
  const shortest = texts.at(-1) ?? title;
  return (
    texts.find((text) => text.length <= MAX) ??
    `${cut(shortest, MAX - REST.length)}${REST}`
  );
};

/** «Итог недели» в беседе. */
export const WeekReportView = NotificationPresenter.for(
  WeekReportNotificationDef,
  weekReportText,
);
