import { PolicyDef, Rule } from 'dmg-core';
import { coordinatorsOf } from './coordinators';

/** Контекст права: кто сейчас руководит компанией по open-polis. */
export type CompanyCtx = { readonly leaderId: string };

/** Ещё и проект: кто его ведёт и не вышел ли из компании. */
export type CompanyProjectCtx = CompanyCtx & {
  readonly managerId: string;
  readonly managerLeft: boolean;
};

/** О цели решают те, кого назвал open-polis: своего правила нет. */
export type CompanyGoalCtx = { readonly acceptorIds: readonly string[] };

export const CompanyPolicy = PolicyDef.define({
  name: 'company',
  label: 'Права в компании',
  description:
    'Тексты «Приёмной» и запись о компании в open-polis правит нынешний руководитель, проекты заводит координатор, меняет он же или тот, кто проект ведёт; цель внутри проекта принимает тот, кого назвал open-polis.',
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
    canAcceptGoal: Rule.of({
      name: 'canAcceptGoal',
      label: 'Тот, кому open-polis даёт принять эту цель',
      denyMessage:
        'Решает о цели её принимающий, а не назван — тот, кто ведёт внешнюю.',
      check: (
        subject: { readonly uuid: string },
        { acceptorIds }: CompanyGoalCtx,
      ) => acceptorIds.includes(subject.uuid),
    }),
    canEditProject: Rule.of({
      name: 'canEditProject',
      label: 'Координатор проектов или тот, кто ведёт этот проект',
      denyMessage: 'Менять проект может координатор или тот, кто его ведёт.',
      check: (subject: { readonly uuid: string }, ctx: CompanyProjectCtx) =>
        coordinatorsOf(ctx).includes(subject.uuid) ||
        (subject.uuid === ctx.managerId && !ctx.managerLeft),
    }),
  },
});
