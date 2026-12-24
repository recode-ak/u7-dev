import { U7DevAppDef } from '@u7-dev/domain';
import { type AnyUiModuleDef, UiSetDef } from 'dmg-ui';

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
