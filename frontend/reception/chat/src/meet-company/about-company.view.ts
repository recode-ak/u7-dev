import { fact, whole } from '@u7-dev/chat-kit';
import { AboutCompanyScreenDef, type CompanyCard } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { people } from '../shared/people';

const SILENT = 'Сведения о компании сейчас не открываются, загляни чуть позже.';
const ALONE = 'Компания только начинает свой путь, команда собирается.';
/** Как компания относится к работе (Нурболат, 2026-12-25). */
const SPIRIT =
  'К работе подходим легко: общее дело для нас — приключение. Ни заработка, ни качества это не отменяет. Наоборот: когда дело нравится, и внимания к нему больше.';
const ASK =
  'Хочешь поговорить о задаче — жми «Обсудить заказ», о работе у нас — «Обсудить работу».';

/** «: Нурболат, Нурлан и ещё 3»; никого не назвали — пусто. */
const named = ({ names, more }: CompanyCard): string => {
  if (names.length === 0) return '';
  return `: ${names.join(', ')}${more === 0 ? '' : ` и ещё ${more}`}`;
};

const card = (company: CompanyCard) => {
  const { name, description, leader, members, voicePath } = company;
  const text = new TextBuilder().bold(name);
  if (description !== undefined) text.line().text(description);
  text.paragraph();
  if (leader !== undefined) fact(text, 'Руководитель', leader).line();
  text.text(
    members === 1 ? ALONE : `В компании ${people(members)}${named(company)}`,
  );
  text.paragraph().text(SPIRIT);
  if (voicePath !== undefined) text.paragraph().text(voicePath);
  return text.paragraph().text(ASK).build();
};

/** «О компании» в беседе. */
export const AboutCompanyView = ScreenPresenter.of(AboutCompanyScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('talk', ['talkOrder', 'talkWork'])
      .join('more', ['howWeWork', 'projects']);
    if (data?.company === undefined) return kit.message(SILENT, options);
    return whole(kit, card(data.company), options);
  },
});
