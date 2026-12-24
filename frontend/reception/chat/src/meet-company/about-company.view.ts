import { whole } from '@u7-dev/chat-kit';
import { AboutCompanyScreenDef, type CompanyCard } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { people } from '../shared/people';

const SILENT = 'Сведения о компании сейчас не открываются, загляни чуть позже.';
const ASK = 'Остался вопрос — напиши руководителю, он ответит сам.';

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
  if (leader !== undefined) text.text(`Руководитель: ${leader}`).line();
  text.text(`В компании ${people(members)}${named(company)}`);
  if (voicePath !== undefined) {
    text
      .paragraph()
      .bold('Как получить голос в общих решениях')
      .line()
      .text(voicePath);
  }
  return text.paragraph().text(ASK).build();
};

/** «О компании» в беседе. */
export const AboutCompanyView = ScreenPresenter.of(AboutCompanyScreenDef, {
  render: ({ data }, kit) => {
    if (data?.company === undefined) return kit.message(SILENT);
    return whole(kit, card(data.company));
  },
});
