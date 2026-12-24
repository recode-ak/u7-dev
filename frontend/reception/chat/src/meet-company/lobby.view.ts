import { whole } from '@u7-dev/chat-kit';
import { type CompanySummary, LobbyScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { people } from '../shared/people';

const PLACES = { leader: 'руководитель', member: 'член компании' } as const;

const HERE = 'Здесь всё о нас: кто мы, как работаем и кому написать.';
const SILENT = 'Сведения о компании сейчас не открываются, загляни чуть позже.';
const COME_IN = [
  'Есть задача — жми «Хочу заказать».',
  'Хочешь к нам на работу — жми «Работать у нас».',
  'Хочешь о нас узнать — тыкай на все кнопки)',
  'Знакомство ничего не стоит и ни к чему не обязывает.',
];

/** Руководителю, пока он о себе не всё написал. */
const UNWRITTEN = {
  invitation: 'приглашение',
  phone: 'телефон',
  replyTime: 'срок ответа',
} as const;

const facts = (text: TextBuilder, company: CompanySummary) => {
  if (company.leader !== undefined) {
    text.text(`Руководитель: ${company.leader}`).line();
  }
  text.text(`В компании: ${people(company.members)}`);
  if (company.place !== 'none') {
    text.line().text(`Ты в компании: ${PLACES[company.place]}`);
  }
};

/** «Приёмная» в беседе. */
export const LobbyView = ScreenPresenter.of(LobbyScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder()
      .bold(LobbyScreenDef.label)
      .paragraph()
      .text(HERE)
      .paragraph();
    if (data?.company === undefined) text.text(SILENT);
    else facts(text, data.company);
    const missing = Object.entries(UNWRITTEN)
      .filter(([part]) => data?.unwritten.some((name) => name === part))
      .map(([, what]) => what);
    if (missing.length > 0) {
      text
        .paragraph()
        .text(
          `На странице «Руководитель» не хватает: ${missing.join(', ')}. Добавь в «Править тексты».`,
        );
    }
    for (const paragraph of COME_IN) text.paragraph().text(paragraph);
    const { options } = ViewRows.of(kit.options)
      .join('company', ['about', 'task'])
      .join('work', ['work', 'howWeWork']);
    return whole(kit, text.build(), options);
  },
});
