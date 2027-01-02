import { Availability } from 'dmg-ui';

/** Кнопка видна, когда данные экрана это позволяют; нет — её нет совсем. */
export const shownIf =
  <Data>(seen: (data: Data) => boolean) =>
  ({ data }: { readonly data: Data }) =>
    seen(data) ? Availability.yes() : Availability.hidden();
