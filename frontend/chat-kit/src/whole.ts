import type { FormattedText, ViewKit, ViewMessage } from 'dmg-ui/chat-ui';
import { TextSplitter } from 'dmg-ui/chat-ui';

/**
 * Текст целиком. Предела у слов компании в open-polis нет, у мессенджера —
 * есть: не помещается в одно сообщение — идёт несколькими, кнопки у последнего.
 */
export const whole = (
  kit: ViewKit,
  text: FormattedText,
  options: ViewKit['options'] = kit.options,
): readonly ViewMessage[] => {
  const parts = new TextSplitter(kit.capabilities.textWithOptions).split(text);
  return parts.map((part, index) =>
    kit.message(part, index === parts.length - 1 ? options : []),
  );
};
