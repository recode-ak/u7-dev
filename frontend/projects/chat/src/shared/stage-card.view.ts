import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { StageCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

type Stage = NonNullable<DataOf<typeof StageCardScreenDef>['stage']>;

const SILENT = 'Стадии сейчас не открываются, загляни чуть позже.';
const NONE = 'Стадий в плане сейчас нет.';
const ALL_ACCEPTED =
  'Все стадии приняты. Посмотреть их можно в «Все стадии», листать — включив в «Опциях».';

const STATES = {
  next: 'Впереди',
  started: 'В работе',
  submitted: 'Сделана, ждёт приёмки',
  accepted: 'Принята',
} as const;

/** Проект закрыт: «в работе» и «впереди» уже неправда. */
const LEFT = {
  next: 'Не начата',
  started: 'Не закончена',
  submitted: 'Сделана, не принята',
  accepted: 'Принята',
} as const;

const about = (stage: Stage, open: boolean) => {
  const { state, due, words, acceptedFor } = stage;
  const text = new TextBuilder()
    .bold(`${stage.stage}. ${stage.name}`)
    .line()
    .text((open ? STATES : LEFT)[state]);
  if (due !== undefined && open && state !== 'accepted') {
    fact(text.line(), 'Срок', due);
  }
  const said = (label: string, what: string | undefined) => {
    if (what !== undefined) text.paragraph().bold(label).line().text(what);
  };
  said('Обещали', stage.result);
  said('Как проверить', stage.check);
  said('Готово', stage.ready);
  said('Где посмотреть', stage.where);
  said(state === 'started' ? 'Что доделать' : 'Просили доделать', stage.remark);
  said('Слова приёмки', words);
  if (acceptedFor !== undefined) {
    fact(text.line(), 'Приняли со слов', acceptedFor);
  }
  return text.build();
};

/** Карточка стадии в беседе. */
export const StageCardView = ScreenPresenter.of(StageCardScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('decide', ['accept', 'acceptOrdered', 'giveBack'])
      .join('turn', ['previous', 'next'])
      .join('more', ['list', 'options']);
    if (data?.total === undefined) return kit.message(SILENT);
    if (data.total === 0) return kit.message(NONE);
    if (data.stage === undefined)
      return whole(kit, new TextBuilder().text(ALL_ACCEPTED).build(), options);
    return whole(kit, about(data.stage, data.open), options, NOTE_ROOM);
  },
});
