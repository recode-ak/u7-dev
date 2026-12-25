import { PolicyDef, Rule } from 'dmg-core';

/** Контекст права: кто сейчас руководит компанией по open-polis. */
export type CompanyCtx = { readonly leaderId: string };

export const CompanyPolicy = PolicyDef.define({
  name: 'company',
  label: 'Права на тексты компании',
  description: 'Тексты «Приёмной» правит только нынешний руководитель.',
  rules: {
    canEditTexts: Rule.of({
      name: 'canEditTexts',
      label: 'Руководитель компании',
      denyMessage: 'Править тексты может только руководитель компании.',
      check: (subject: { readonly uuid: string }, { leaderId }: CompanyCtx) =>
        subject.uuid === leaderId,
    }),
  },
});
