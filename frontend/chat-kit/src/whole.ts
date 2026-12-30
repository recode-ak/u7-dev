import type { FormattedText, ViewKit, ViewMessage } from 'dmg-ui/chat-ui';
import { TextSplitter } from 'dmg-ui/chat-ui';

/**
 * Место под заметку об исходе: `dmg-ui` ставит её над первым сообщением уже
 * после деления и лишнее обрезает. В заметке бывает имя — до 500 знаков, а под
 * ней, когда сервис молчит, — строка «Данные могли устареть…».
 */
export const NOTE_ROOM = 700;

/**
 * Текст целиком. Предела у слов компании в open-polis нет, у мессенджера —
 * есть: не помещается в одно сообщение — идёт несколькими, кнопки у последнего.
 */
export const whole = (
  kit: ViewKit,
  text: FormattedText,
  options: ViewKit['options'] = kit.options,
  noteRoom = 0,
): readonly ViewMessage[] => {
  const { max, unit } = kit.capabilities.textWithOptions;
  const parts = new TextSplitter({ max: max - noteRoom, unit }).split(text);
  return parts.map((part, index) =>
    kit.message(part, index === parts.length - 1 ? options : []),
  );
};
