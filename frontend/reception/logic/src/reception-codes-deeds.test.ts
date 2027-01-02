import { describe, expect, it } from 'bun:test';
import { Trace } from 'dmg-core/app';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { OUTSIDER, receptionKit, subjectOf } from './reception-kit.fixture';

// «Дела» открываются со всех пяти экранов «Приёмной». Экраны поднимаем из
// адресов, как прежние сообщения: кнопка там звалась «Проекты», имя действия то же.

const options = RuntimeKit.options({ subject: subjectOf(OUTSIDER) });

describe('вход в «Дела»', () => {
  it.each(['welcome', 'lobby', 'aboutCompany', 'workWithUs', 'haveTask'])(
    '%s — на список',
    async (name) => {
      const { kit } = receptionKit();
      const found = await kit.runtime.restore(
        {
          address: { screen: `u7DevUi/reception/${name}`, params: {} },
          revision: 0,
        },
        options,
      );
      if (!found.ok) throw new Error(JSON.stringify(found.error));
      const screen = found.value;
      expect(
        await screen.act({
          action: 'projects',
          input: {},
          revision: screen.view().revision,
          confirmed: true,
          trace: Trace.fromRequest({ requestId: 'r-1' }),
        }),
      ).toMatchObject({
        address: { screen: 'u7DevUi/projects/projectList', params: {} },
      });
    },
  );
});
