import { PolicyDef, Rule } from 'dmg-core';
import { coordinatorsOf } from './coordinators';

/** Контекст права: кто сейчас руководит компанией по open-polis. */
export type CompanyCtx = { readonly leaderId: string };

export const CompanyPolicy = PolicyDef.define({
  name: 'company',
  label: 'Права в компании',
  description:
    'Тексты «Приёмной» правит нынешний руководитель, проекты заводит координатор.',
  rules: {
    canEditTexts: Rule.of({
      name: 'canEditTexts',
      label: 'Руководитель компании',
      denyMessage: 'Править тексты может только руководитель компании.',
      check: (subject: { readonly uuid: string }, { leaderId }: CompanyCtx) =>
        subject.uuid === leaderId,
    }),
    canStartProject: Rule.of({
      name: 'canStartProject',
      label: 'Координатор проектов',
      denyMessage: 'Заводить проекты может только координатор.',
      check: (subject: { readonly uuid: string }, ctx: CompanyCtx) =>
        coordinatorsOf(ctx).includes(subject.uuid),
    }),
  },
});
