import { describe, expect, it } from 'bun:test';
import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { CompanyRecordScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { receptionKit, TEXTS } from '../reception-kit.fixture';

// Когда запись о компании можно менять: и компания прочитана, и право есть.
// Их отвечают разные операции, поэтому бывает и одно без другого.

const open = async (readable: boolean, canEdit: boolean) => {
  const { kit } = receptionKit();
  kit.ucs.answer(GetCompanyTextsUcDef, ok({ ...TEXTS, canEdit }));
  if (!readable) {
    kit.ucs.answer(
      GetPolisUcDef,
      err(
        ErrorDef.serialize(
          CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
        ),
      ),
    );
  }
  const screen = await kit.runtime.open(
    CompanyRecordScreenDef.at({ part: 'description' }),
    RuntimeKit.options({}),
  );
  return screen.view().actions.map(({ name }) => name);
};

describe('экран companyRecord', () => {
  it.each([
    [true, true, ['edit']],
    [true, false, []],
    [false, true, []],
  ])(
    'прочитана — %p, право — %p: кнопки %j',
    async (readable, canEdit, buttons) => {
      expect(await open(readable, canEdit)).toEqual(buttons);
    },
  );
});
