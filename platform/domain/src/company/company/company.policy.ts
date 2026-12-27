import { PolicyDef, Rule } from 'dmg-core';
import {
  acceptorsOf,
  coordinatorsOf,
  type StageDeciders,
} from './coordinators';

/** Контекст права: кто сейчас руководит компанией по open-polis. */
export type CompanyCtx = { readonly leaderId: string };

/** Ещё и проект: кто его ведёт и не вышел ли из компании. */
export type CompanyProjectCtx = CompanyCtx & {
  readonly managerId: string;
  readonly managerLeft: boolean;
};

/** Ещё и проект: кто решает о его стадиях. */
export type CompanyStageCtx = CompanyCtx & StageDeciders;

export const CompanyPolicy = PolicyDef.define({
  name: 'company',
  label: 'Права в компании',
  description:
    'Тексты «Приёмной» и запись о компании в open-polis правит нынешний руководитель, проекты заводит координатор, меняет он же или тот, кто проект ведёт; стадии принимает названный принимающий, а не назван — координатор; у проекта со своим полисом — его команда.',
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
    canAcceptStage: Rule.of({
      name: 'canAcceptStage',
      label: 'Принимающий, а не назван — координатор',
      denyMessage:
        'Решает о стадии тот, кого назвали принимающим; не назвали — координатор.',
      check: (subject: { readonly uuid: string }, ctx: CompanyStageCtx) =>
        acceptorsOf(ctx).includes(subject.uuid),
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
