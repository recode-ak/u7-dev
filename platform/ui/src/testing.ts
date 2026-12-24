import { U7DevAppDef } from '@u7-dev/domain';
import {
  type ActionSteps,
  type AnyScreenDef,
  type AnyUiModuleDef,
  CodeLoader,
  CodeLoaders,
  ScreenCode,
  UiSetDef,
} from 'dmg-ui';

/**
 * Набор из одного раздела — для тестов раздела, который в соседний не ведёт.
 * Имя — как у общего: адреса экранов те же.
 */
export const onlySection = <M extends AnyUiModuleDef>(section: M) =>
  UiSetDef.define({
    name: 'u7DevUi',
    label: section.label,
    description: 'Набор теста: один раздел.',
    app: U7DevAppDef,
    modules: [section],
  });

const opened = (): never => {
  throw new Error('тест раздела открыл экран соседнего раздела');
};

/** Соседа тест раздела не открывает: показ его примеров данных не читает. */
class NeighbourScreenCode extends ScreenCode<AnyScreenDef> {
  override readonly actions: Partial<ActionSteps<AnyScreenDef>>;

  constructor(screen: AnyScreenDef) {
    super();
    this.actions = Object.fromEntries(
      Object.keys(screen.actions).map((name) => [name, { done: opened }]),
    );
  }

  override load(): never {
    return opened();
  }
}

/**
 * Коды соседнего раздела для тестов того, кто в него ведёт: общему набору
 * нужны все реестры, а настоящих кодов соседа раздел не видит (UI-30, UI-31).
 */
export const neighbourCodes = (section: AnyUiModuleDef): CodeLoaders =>
  CodeLoaders.of(
    section,
    section.screens.map((screen) =>
      CodeLoader.screen(screen, async () => new NeighbourScreenCode(screen)),
    ),
  );
