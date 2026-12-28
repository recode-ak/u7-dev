import type { AppUser } from '@u7-dev/kernel';
import {
  HelpScreenDef,
  LobbyScreenDef,
  ProjectCardScreenDef,
  type WelcomeScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import {
  AuthoredTasksScreenDef,
  MyReportsScreenDef,
  MyTasksScreenDef,
} from 'open-polis/tasks-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { isOurs } from '../shared/is-ours';
import { type Polis, readCompany } from '../shared/read-company';

type Screen = typeof WelcomeScreenDef;

const brief = ({ name, description }: Polis) => ({
  name,
  ...(description === undefined ? {} : { description: description.text }),
});

/** Неузнанному отвечает раннер разовым сообщением: кнопки бы не сработали. */
const recognizedOnly = ({ data }: { readonly data: DataOf<Screen> }) =>
  data.recognized ? Availability.yes() : Availability.hidden();

/** Задачи и записи о сделанном — только своим. */
const oursOnly = ({ data }: { readonly data: DataOf<Screen> }) =>
  data.ours ? Availability.yes() : Availability.hidden();

/**
 * Код «Старта». Имя — у субъекта беседы: его назвал open-users, когда узнал
 * человека. Субъекта нет — не узнали: ни имени, ни кнопок.
 */
export class WelcomeScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    lobby: { done: () => LobbyScreenDef.at({}) },
    projects: { done: () => ProjectCardScreenDef.at({}) },
    tasks: { done: () => MyTasksScreenDef.at({}) },
    authored: { done: () => AuthoredTasksScreenDef.at({}) },
    done: { done: () => MyReportsScreenDef.at({}) },
    help: { done: () => HelpScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    lobby: recognizedOnly,
    projects: recognizedOnly,
    tasks: oursOnly,
    authored: oursOnly,
    done: oursOnly,
    help: recognizedOnly,
  };

  override async load({
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const polis = await readCompany(this.company, read);
    return ok({
      recognized: subject !== undefined,
      ours: subject !== undefined && isOurs(polis, subject.uuid),
      ...(subject?.name === undefined ? {} : { name: subject.name }),
      ...(polis === undefined ? {} : { company: brief(polis) }),
    });
  }
}
